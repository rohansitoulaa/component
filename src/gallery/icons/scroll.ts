"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const key = "iconScroll";

/** Keeps the scroll place with this step of the history. */
export function savePlace() {
  // With Next's own state in it, this doesn't count as a new address.
  window.history.replaceState(
    { ...window.history.state, [key]: Math.round(window.scrollY) },
    "",
  );
}

/**
 * Brings back the scroll place on Back and Forward. The browser does so too
 * early, when the list still has another length. Any other change of the list
 * goes to its top.
 */
export function useScrollPlace(
  list: RefObject<HTMLElement | null>,
  listKey: string,
  /** Changes with the address, after the list has. */
  address: unknown,
) {
  const target = useRef<number>(undefined);
  const lastKey = useRef<string>(undefined);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function onScroll() {
      timer ??= setTimeout(() => {
        timer = undefined;
        savePlace();
      }, 150);
    }
    function onPopState(event: PopStateEvent) {
      clearTimeout(timer);
      timer = undefined;
      target.current = event.state?.[key] ?? 0;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  useLayoutEffect(() => {
    const isFirst = lastKey.current === undefined;
    const isNew = lastKey.current !== listKey;
    lastKey.current = listKey;
    const place = isFirst ? window.history.state?.[key] : target.current;
    target.current = undefined;
    if (typeof place === "number") {
      window.scrollTo({ top: place, behavior: "instant" });
    } else if (isNew && !isFirst && list.current) {
      const margin = parseFloat(getComputedStyle(list.current).scrollMarginTop);
      if (list.current.getBoundingClientRect().top < margin) {
        list.current.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
  }, [list, listKey, address]);
}

const time = 240;

/** Scrolls by a distance with the tray. Anything else that scrolls ends it. */
export function scrollAlong(distance: number, isInstant: boolean) {
  if (
    isInstant ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    window.scrollBy({ top: distance, behavior: "instant" });
    return () => undefined;
  }
  const from = window.scrollY;
  const start = performance.now();
  let frame = requestAnimationFrame(step);
  const events = ["wheel", "touchstart", "keydown"] as const;

  function stop() {
    cancelAnimationFrame(frame);
    for (const name of events) window.removeEventListener(name, stop);
  }
  function step(now: number) {
    const share = Math.min(1, Math.max(0, (now - start) / time));
    const eased = 1 - (1 - share) ** 4;
    window.scrollTo({ top: from + distance * eased, behavior: "instant" });
    if (share < 1) frame = requestAnimationFrame(step);
    else stop();
  }
  for (const name of events) {
    window.addEventListener(name, stop, { passive: true });
  }
  return stop;
}
