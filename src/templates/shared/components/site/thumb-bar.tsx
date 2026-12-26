"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { CallBar } from "@/library/call-bar/call-bar";
import { SiteLink } from "./site-link";

/** The number at the thumb, whenever no other one to press is on the screen. */
export function ThumbBar({
  others = "header a[href^='tel:'], main a[href^='tel:']",
  ...props
}: Pick<ComponentProps<typeof CallBar>, "call" | "action"> & {
  /** What does the same in the page, as a selector. */
  others?: string;
}) {
  const isAlone = useAlone(others);
  return (
    <CallBar
      {...props}
      after={isAlone ? 0 : Infinity}
      linkComponent={SiteLink}
    />
  );
}

/** Whether none of these is on the screen. */
export function useAlone(others: string) {
  const [isAlone, setIsAlone] = useState(false);

  // After every render, because a link can bring other buttons.
  useEffect(() => {
    const inView = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { target, isIntersecting, intersectionRatio } = entry;
          // From below, the first line of it counts, or the bar would cover it.
          const isBelow = entry.boundingClientRect.top > innerHeight / 2;
          if (isIntersecting && (isBelow || intersectionRatio >= 0.9)) {
            inView.add(target);
          } else {
            inView.delete(target);
          }
        }
        setIsAlone(inView.size === 0);
      },
      { threshold: [0, 0.9] },
    );
    for (const other of document.querySelectorAll(others)) {
      observer.observe(other);
    }
    return () => observer.disconnect();
  });
  return isAlone;
}
