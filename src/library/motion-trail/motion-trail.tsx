"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const lessMotion = "(prefers-reduced-motion: reduce)";

function onMotionChange(update: () => void) {
  const query = matchMedia(lessMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function useReducedMotion() {
  return useSyncExternalStore(
    onMotionChange,
    () => matchMedia(lessMotion).matches,
    () => false,
  );
}

/** Copies behind it, at most. */
const mostCopies = 10;
/** How long nothing moves before the copies are taken away, in milliseconds. */
const restTime = 300;
/** How often it looks for movement while everything rests, in milliseconds. */
const lookTime = 90;
/** How far a copy is from the real thing before it shows fully, in pixels. */
const clear = 12;

/** Everything that says where a thing is and how it is turned. */
const placed = [
  "transform",
  "translate",
  "rotate",
  "scale",
  "transformOrigin",
  "offsetDistance",
] as const;

type Moment = {
  time: number;
  styles: Record<string, string>;
  /** Its corners, inside the wrapper. */
  corners: [left: number, top: number, right: number, bottom: number];
};

function look(thing: HTMLElement, root: HTMLElement): Moment {
  const style = getComputedStyle(thing);
  const box = thing.getBoundingClientRect();
  const outer = root.getBoundingClientRect();
  return {
    time: performance.now(),
    styles: {
      left: `${thing.offsetLeft}px`,
      top: `${thing.offsetTop}px`,
      ...Object.fromEntries(placed.map((name) => [name, style[name]])),
    },
    corners: [
      box.left - outer.left,
      box.top - outer.top,
      box.right - outer.left,
      box.bottom - outer.top,
    ],
  };
}

/** The farthest any side of it moved. */
function getGap(a: Moment, b: Moment) {
  return Math.max(...a.corners.map((side, i) => Math.abs(side - b.corners[i])));
}

/** A picture of it that can't be focused, sent with a form or found by id. */
function copy(thing: HTMLElement) {
  const twin = thing.cloneNode(true) as HTMLElement;
  for (const node of [twin, ...twin.querySelectorAll("[id], [name]")]) {
    node.removeAttribute("id");
    node.removeAttribute("name");
  }
  twin.querySelectorAll("img").forEach((img) => {
    img.loading = "eager";
    img.decoding = "sync";
  });
  Object.assign(twin.style, {
    position: "absolute",
    right: "auto",
    bottom: "auto",
    margin: "0",
    width: `${thing.offsetWidth}px`,
    height: `${thing.offsetHeight}px`,
    maxWidth: "none",
    animation: "none",
    transition: "none",
    opacity: "0",
  });
  return twin;
}

export interface MotionTrailProps extends ComponentProps<"div"> {
  /** How many copies follow, from 1 to 10. */
  copies?: number;
  /** How far each copy is behind the one before it, in milliseconds. */
  gap?: number;
  /** How strong the first copy is, from 0 to 1. The others fade out from there. */
  strength?: number;
}

export function MotionTrail({
  copies = 6,
  gap = 34,
  strength = 0.5,
  className,
  children,
  ref,
  ...props
}: MotionTrailProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  useEffect(() => {
    const box = root.current;
    const behind = stage.current;
    if (!box || !behind || reducedMotion) return;
    const count = Math.round(Math.min(Math.max(copies, 1), mostCopies));
    const wait = Math.max(gap, 1);
    let thing: HTMLElement | null = null;
    let past: Moment[] = [];
    let twins: HTMLElement[] = [];
    let movedAt = -Infinity;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function clean() {
      behind?.replaceChildren();
      twins = [];
    }

    function pause() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clean();
      past = [];
    }

    function watch() {
      if (!box || !behind) return;
      const first = box.firstElementChild;
      const next =
        first instanceof HTMLElement && first !== behind ? first : null;
      if (next !== thing) {
        clean();
        past = [];
        thing = next;
      }
      if (thing) {
        const now = look(thing, box);
        const before = past.at(-1);
        // Where it rested stands in for the time nobody was looking.
        if (before && twins.length === 0) before.time = now.time - 16;
        if (before && getGap(now, before) > 0.2) {
          movedAt = now.time;
          if (twins.length === 0) {
            twins = Array.from({ length: count }, () => copy(thing!));
            // The faintest is at the bottom.
            behind.replaceChildren(...twins.toReversed());
          }
        }
        past.push(now);

        twins.forEach((twin, index) => {
          const then = now.time - (index + 1) * wait;
          const moment = past.findLast(({ time }) => time <= then) ?? past[0];
          const shows = Math.min(getGap(now, moment) / clear, 1);
          Object.assign(twin.style, moment.styles, {
            opacity: `${strength * (1 - index / (count + 1)) * shows}`,
          });
        });
        const oldest = now.time - (count + 1) * wait;
        while (past.length > 2 && past[1].time < oldest) past.shift();

        if (now.time - movedAt < restTime + (count + 1) * wait) {
          frame = requestAnimationFrame(watch);
          return;
        }
        clean();
        past = [now];
      }
      timer = setTimeout(watch, lookTime);
    }

    const observer = new IntersectionObserver((entries) => {
      pause();
      if (entries[entries.length - 1].isIntersecting) watch();
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      pause();
    };
  }, [copies, gap, strength, reducedMotion]);

  return (
    <div
      {...props}
      ref={root}
      className={cn("relative isolate min-w-0", className)}
    >
      {children}
      <div
        ref={stage}
        aria-hidden
        inert
        className="pointer-events-none absolute inset-0 -z-10 select-none print:hidden"
      />
    </div>
  );
}
