"use client";

import { useSyncExternalStore } from "react";
import { mostKept, readPlaces } from "../../lib/search";

/* The houses somebody put aside, by their slugs. They last as long as the tab,
   and nobody else ever gets them. */

const key = "kept-houses";
const listeners = new Set<() => void>();
/** For a browser that lets nobody store anything. */
let memory = "";
/** Somebody just wanted one more than fits. */
let isFull = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read() {
  try {
    return sessionStorage.getItem(key) ?? memory;
  } catch {
    return memory;
  }
}

function tell() {
  for (const listener of listeners) listener();
}

export function setKept(slugs: string[]) {
  memory = slugs.join(",");
  isFull = false;
  try {
    sessionStorage.setItem(key, memory);
  } catch {
    // Then it lasts until the page is loaded again.
  }
  tell();
}

/** Puts one aside, or takes it out again. */
export function changeKept(slug: string) {
  const kept = readPlaces(read());
  if (kept.includes(slug)) {
    setKept(kept.filter((one) => one !== slug));
  } else if (kept.length < mostKept) {
    setKept([...kept, slug]);
  } else {
    isFull = true;
    tell();
  }
}

/** `first` is what the address says, for the HTML from the server. */
export function useKept(first: string[]) {
  const text = useSyncExternalStore(subscribe, read, () => first.join(","));
  const full = useSyncExternalStore(
    subscribe,
    () => isFull,
    () => false,
  );
  return { kept: readPlaces(text), isFull: full };
}
