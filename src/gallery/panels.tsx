"use client";

import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const time = 180;

/**
 * Shows one panel and fades to another. All of them stay in the page, so they
 * keep their state. Hidden ones are not displayed, which also
 * stops their animations.
 */
export function Panels({
  shown,
  panels,
}: {
  shown: string;
  panels: Record<string, ReactNode>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(shown);
  const [first] = useState(shown);
  const [ready, setReady] = useState(false);

  // The others are added once the page is quiet, so the first change is quick.
  useEffect(() => {
    const timer = setTimeout(() => startTransition(() => setReady(true)), 300);
    return () => clearTimeout(timer);
  }, []);

  // Whatever lies below moves along with the height instead of jumping.
  useLayoutEffect(() => {
    const element = box.current;
    const leaving = element?.querySelector<HTMLElement>(
      `:scope > [data-panel="${last.current}"]`,
    );
    last.current = shown;
    if (!element || !leaving || leaving.dataset.panel === shown) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Halfway through an earlier change, it goes on from there.
    const [running] = element.getAnimations();
    const from = running ? element.offsetHeight : leaving.offsetHeight;
    running?.cancel();
    const to = element.offsetHeight;
    if (from === 0 || from === to) return;
    element.animate(
      [
        { height: `${from}px`, overflow: "clip" },
        { height: `${to}px`, overflow: "clip" },
      ],
      { duration: time, easing: "ease-out" },
    );
  }, [shown]);

  return (
    <div ref={box} className="relative">
      {Object.entries(panels).map(
        ([name, panel]) =>
          (ready || name === first || name === shown) && (
            <div
              key={name}
              data-panel={name}
              inert={name !== shown}
              style={{ transitionDuration: `${time}ms` }}
              className={cn(
                "flex flex-col gap-4 transition-[opacity,display] transition-discrete ease-out motion-reduce:transition-none",
                name === shown
                  ? "starting:opacity-0"
                  : "absolute inset-x-0 top-0 hidden opacity-0",
              )}
            >
              {panel}
            </div>
          ),
      )}
    </div>
  );
}
