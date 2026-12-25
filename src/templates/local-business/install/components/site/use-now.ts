"use client";

import { useSyncExternalStore } from "react";

const minute = 60_000;

function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function wait() {
    timer = setTimeout(
      () => {
        onChange();
        wait();
      },
      minute - (Date.now() % minute),
    );
  }
  wait();
  // A phone stops the clock while the page is in the background.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * The time, a new one every minute. It is null in the first HTML: the page is
 * built once, and the hour of the build would stay in it.
 */
export function useNow() {
  const now = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / minute),
    () => null,
  );
  return now === null ? null : new Date(now * minute);
}
