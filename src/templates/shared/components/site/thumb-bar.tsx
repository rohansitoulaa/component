"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { CallBar } from "@/library/call-bar/call-bar";
import { SiteLink } from "./site-link";

/** As high as the bar, which would cover a button there. */
const barHeight = 64;

/** The number at the thumb, whenever no other one to press is on the screen. */
export function ThumbBar(
  props: Pick<ComponentProps<typeof CallBar>, "call" | "action">,
) {
  const [isAlone, setIsAlone] = useState(false);

  // After every render, because a link can bring other buttons.
  useEffect(() => {
    const inView = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          if (intersectionRatio >= 0.9) inView.add(target);
          else inView.delete(target);
        }
        setIsAlone(inView.size === 0);
      },
      { rootMargin: `0px 0px -${barHeight}px 0px`, threshold: 0.9 },
    );
    const others = document.querySelectorAll(
      "header a[href^='tel:'], main a[href^='tel:']",
    );
    for (const other of others) observer.observe(other);
    return () => observer.disconnect();
  });

  return (
    <CallBar
      {...props}
      after={isAlone ? 0 : Infinity}
      linkComponent={SiteLink}
    />
  );
}
