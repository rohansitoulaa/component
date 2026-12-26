"use client";

import { useRouter } from "next/navigation";
import { lazy, useCallback, useEffect, type ComponentType } from "react";
import type {
  Navigate,
  TemplatePreviewProps,
} from "@/registry/define-template";
import {
  getOwnSearch,
  getSiteHref,
  keepSettings,
  type SiteMessage,
} from "@/registry/preview";
import { followLinks, isInside } from "./follow-links";
import { frameStyles } from "./frame-styles";
import type { Mode } from "./mode";

const previews: Record<
  string,
  ComponentType<TemplatePreviewProps>
> = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: ComponentType<TemplatePreviewProps> }>(
      "../templates/*/preview.tsx",
    ),
  ).map(([file, load]) => [file.split("/").at(-2), lazy(load)]),
);

function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
}

/** A page of a template. Its links lead to its other pages, and nowhere else. */
export function TemplatePreview({
  name,
  demo,
  path,
  search,
  state,
  mode,
  now,
}: {
  name: string;
  demo: string;
  path: string;
  /** What is after the "?" in the address. */
  search: string;
  /** One of the template's states, if it has any. */
  state?: string;
  mode?: Mode;
  /** Stops the clock at this time. */
  now?: string;
}) {
  const base = getSiteHref(name, "/");
  const router = useRouter();

  useEffect(() => {
    if (mode) setMode(mode);
  }, [mode]);

  // The gallery's list of pages follows a link that is used in here.
  useEffect(() => {
    if (window.parent === window) return;
    const message: SiteMessage = {
      type: "magpie:path",
      path,
      demo,
      state,
      search: getOwnSearch(search),
    };
    window.parent.postMessage(message, window.location.origin);
  }, [path, demo, state, search]);

  const navigate: Navigate = useCallback(
    (href, { replace = false, scroll = true } = {}) => {
      const { origin, pathname, search, hash } = new URL(
        href,
        window.location.href,
      );
      if (origin !== window.location.origin || !isInside(base, pathname)) {
        return;
      }
      const next = keepSettings(
        pathname + search + hash,
        window.location.search,
      );
      if (replace) router.replace(next, { scroll });
      else router.push(next, { scroll });
    },
    [base, router],
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    window.addEventListener(
      "message",
      ({ origin, source, data }: MessageEvent<SiteMessage>) => {
        if (origin !== window.location.origin) return;
        if (source !== window.parent) return;
        if (data?.type === "magpie:go") {
          const { path, demo, state, search } = data;
          const next = new URLSearchParams(search);
          next.set("demo", demo);
          if (state) next.set("state", state);
          navigate(`${getSiteHref(name, path)}?${next}`);
        }
        if (data?.type === "magpie:mode") setMode(data.mode);
      },
      { signal },
    );

    followLinks(base, navigate, signal);
    return () => controller.abort();
  }, [base, name, navigate]);

  const Preview = previews[name];
  if (!Preview) throw new Error(`src/templates/${name} has no preview.tsx`);
  return (
    <>
      <style>{frameStyles}</style>
      {/* scripts/previews.mjs waits for this one. */}
      <div data-section className="bg-background text-foreground">
        <Preview
          demo={demo}
          path={path}
          base={base}
          search={search}
          state={state}
          navigate={navigate}
          now={now}
        />
      </div>
    </>
  );
}
