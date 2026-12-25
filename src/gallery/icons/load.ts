"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Drawing } from "@/icons/drawing";
import {
  mostDrawings,
  toDrawingsUrl,
  unpackWall,
  type PackedWall,
} from "@/icons/wall";
import { createBatches } from "./batches";
import { createCollection, type Collection, type LibraryInfo } from "./view";

/* What the page loads from /r/icons, kept until the tab is closed. */

const patience = 20_000;

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const limit = AbortSignal.timeout(patience);
  const response = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, limit]) : limit,
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

type Index = { status: "loading" | "failed" | "ready"; data?: Collection };

const loading: Index = { status: "loading" };
const indexes = new Map<string, Index>();
const indexListeners = new Set<() => void>();

function setIndex(dataUrl: string, index: Index) {
  indexes.set(dataUrl, index);
  indexListeners.forEach((tell) => tell());
}

export async function loadIndex(
  dataUrl: string,
  libraries: readonly LibraryInfo[],
) {
  const known = indexes.get(dataUrl);
  if (known && known.status !== "failed") return;
  setIndex(dataUrl, loading);
  try {
    const wall = await getJson<PackedWall>(`${dataUrl}/index.json`);
    const data = createCollection(unpackWall(wall), libraries);
    setIndex(dataUrl, { status: "ready", data });
  } catch {
    setIndex(dataUrl, { status: "failed" });
  }
}

function subscribeToIndex(tell: () => void) {
  indexListeners.add(tell);
  return () => indexListeners.delete(tell);
}

/** Every icon by name. */
export function useIndex(dataUrl: string, libraries: readonly LibraryInfo[]) {
  useEffect(() => {
    if (!indexes.has(dataUrl)) void loadIndex(dataUrl, libraries);
  }, [dataUrl, libraries]);
  return useSyncExternalStore(
    subscribeToIndex,
    () => indexes.get(dataUrl) ?? loading,
    () => loading,
  );
}

type Drawings = ReturnType<typeof createBatches<Drawing>>;
const drawings = new Map<string, Drawings>();

export function getDrawings(dataUrl: string): Drawings {
  let batches = drawings.get(dataUrl);
  if (!batches) {
    batches = createBatches<Drawing>(
      (ids, signal) => getJson(toDrawingsUrl(dataUrl, ids), signal),
      mostDrawings,
    );
    drawings.set(dataUrl, batches);
  }
  return batches;
}

export type Language = "ts" | "js";

export type CodeRequest = {
  id: string;
  language: Language;
  /** Left out for the icon's own line width. */
  stroke?: number;
  /** Also coloured, to show it. */
  html?: boolean;
};

export type IconCode = {
  file: { name: string; code: string; html?: string };
  /** What the code needs besides React. */
  packages: string[];
  source: string;
};

const mostCodes = 100;
const codes = new Map<
  string,
  { promise: Promise<IconCode>; code?: IconCode }
>();

export function toCodeUrl(
  dataUrl: string,
  { id, language, stroke, html }: CodeRequest,
) {
  const params = new URLSearchParams({ id, lang: language });
  if (stroke !== undefined) params.set("stroke", String(stroke));
  if (html) params.set("html", "1");
  return `${dataUrl}/code.json?${params}`;
}

/** The code if it is here already, so that it can be copied at once. */
export function peekCode(url: string) {
  return codes.get(url)?.code;
}

export function loadCode(url: string) {
  const known = codes.get(url);
  if (known) return known.promise;
  const promise = getJson<IconCode>(url);
  const entry: { promise: Promise<IconCode>; code?: IconCode } = { promise };
  codes.set(url, entry);
  if (codes.size > mostCodes) codes.delete(codes.keys().next().value as string);
  promise.then(
    (code) => (entry.code = code),
    () => codes.delete(url),
  );
  return promise;
}

/**
 * The code at an address. `attempt` asks again after an error, and nothing is
 * loaded without an address.
 */
export function useCode(url: string | undefined, attempt: number, delay = 0) {
  const [result, setResult] = useState<{ url: string; code?: IconCode }>();

  useEffect(() => {
    if (!url) return;
    let isCurrent = true;
    const timer = setTimeout(
      () =>
        loadCode(url).then(
          (code) => isCurrent && setResult({ url, code }),
          () => isCurrent && setResult({ url }),
        ),
      peekCode(url) ? 0 : delay,
    );
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [url, attempt, delay]);

  const isThis = result?.url === url;
  return {
    code: isThis ? result?.code : undefined,
    hasFailed: isThis && !!result && !result.code,
    /** What came last, for this address or the one before. */
    last: result?.code,
  };
}
