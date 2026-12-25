"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type RefObject,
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

/** Enough of it is on screen to be worth playing, however tall it is. */
const thresholds = [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3];
function isInSight(entry: IntersectionObserverEntry) {
  const screen = entry.rootBounds?.height ?? innerHeight;
  return (
    entry.isIntersecting &&
    (entry.intersectionRatio >= 0.29 ||
      entry.intersectionRect.height >= screen * 0.3)
  );
}

/** Plays once in view, on hover, now and then or when `replay` changes, but never off screen
    or with reduced motion. */
function useTrigger({
  root,
  trigger,
  interval,
  replay,
  onPlay,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  trigger: "view" | "hover" | "interval" | "manual";
  /** In milliseconds. */
  interval: number;
  replay?: string | number;
  onPlay: () => void;
  onStop: () => void;
}) {
  const lastReplay = useRef(replay);
  const onScreen = useRef(false);
  const reducedMotion = useReducedMotion();
  const play = useEffectEvent(onPlay);
  const stop = useEffectEvent(onStop);

  useEffect(() => {
    const box = root.current;
    if (!box || reducedMotion) return;
    const controller = new AbortController();
    const { signal } = controller;
    let played = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        onScreen.current = entry.isIntersecting;
        if (!entry.isIntersecting) stop();
        if (trigger === "interval") {
          clearInterval(timer);
          if (entry.isIntersecting) {
            timer = setInterval(() => {
              if (!document.hidden) play();
            }, interval);
          }
        }
        if (trigger === "view" && !played && isInSight(entry)) {
          played = true;
          play();
        }
      },
      { threshold: thresholds },
    );
    observer.observe(box);

    if (trigger === "hover") {
      // A tap counts as hover, and so does reaching it with the keyboard.
      const onPointer = (event: PointerEvent) => {
        const touch = event.pointerType === "touch";
        if (touch === (event.type === "pointerdown")) play();
      };
      const onFocus = () => {
        if (box.querySelector(":focus-visible")) play();
      };
      box.addEventListener("pointerenter", onPointer, { signal });
      box.addEventListener("pointerdown", onPointer, { signal });
      box.addEventListener("focusin", onFocus, { signal });
    }
    return () => {
      controller.abort();
      clearInterval(timer);
      observer.disconnect();
      onScreen.current = false;
      stop();
    };
  }, [root, trigger, interval, reducedMotion]);

  useEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    if (!reducedMotion && onScreen.current) play();
  }, [replay, reducedMotion]);
}

/** Speeds up and slows down gently, so the light reads as gliding. */
const glide = "cubic-bezier(0.37, 0, 0.63, 1)";
/** How far the band leans, in degrees. */
const lean = 20;
/** Bands on the surface at once, at most. */
const mostBands = 3;
/** The shortest time between two sweeps on a timer, in milliseconds. */
const shortestWait = 1500;

/** The band across its middle, from one edge to the other. Its sides carry a
    little of the brand colour, so it also shows on a white surface. */
const stops = [
  { at: -1, light: 0, tint: 0 },
  { at: -0.75, light: 0.08, tint: 0.05 },
  { at: -0.5, light: 0.3, tint: 0.16 },
  { at: -0.25, light: 0.7, tint: 0.14 },
  { at: 0, light: 1, tint: 0 },
  { at: 0.25, light: 0.7, tint: 0.14 },
  { at: 0.5, light: 0.3, tint: 0.16 },
  { at: 0.75, light: 0.08, tint: 0.05 },
  { at: 1, light: 0, tint: 0 },
];

function getBand(color: string, half: number) {
  const parts = stops.map(({ at, light, tint }) => {
    const sum = light + tint;
    const mix = sum ? (light / sum) * 100 : 0;
    return `color-mix(in oklab, color-mix(in oklab, white ${mix}%, ${color}) ${Math.min(sum, 1) * 100}%, transparent) calc(50% + ${at * half}px)`;
  });
  return `linear-gradient(${90 + lean}deg, ${parts.join(", ")})`;
}

export interface LightSweepProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, the pointer, a timer, or only `replay`. */
  trigger?: "view" | "hover" | "interval" | "manual";
  /** How long the light takes to cross, in milliseconds. */
  duration?: number;
  /** How bright it is, from 0 to 1. */
  strength?: number;
  /** How wide the band is, as a percentage of the surface. */
  width?: number;
  /** The time between two sweeps on a timer, in milliseconds. 1500 at least. */
  interval?: number;
  /** The tint at the sides of the band. Any CSS colour. */
  color?: string;
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function LightSweep({
  trigger = "view",
  duration = 1000,
  strength = 0.5,
  width = 35,
  interval = 4000,
  color = "var(--primary)",
  replay,
  className,
  children,
  ref,
  ...props
}: LightSweepProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function play() {
    const outer = root.current;
    const surface = stage.current;
    if (!outer || !surface || surface.childElementCount >= mostBands) return;
    const frame = outer.getBoundingClientRect();
    const range = document.createRange();
    range.setStart(outer, 0);
    range.setEndBefore(surface);
    const box = range.getBoundingClientRect();
    if (!box.width || !box.height) return;

    // Something around it may be scaled.
    const zoom = outer.offsetWidth / frame.width;
    const across = box.width * zoom;
    const tall = box.height * zoom;
    // Exactly over the content, with the same corners.
    const only = outer.childElementCount === 2 ? outer.firstElementChild : null;
    Object.assign(surface.style, {
      left: `${(box.left - frame.left) * zoom}px`,
      top: `${(box.top - frame.top) * zoom}px`,
      width: `${across}px`,
      height: `${tall}px`,
      borderRadius: only ? getComputedStyle(only).borderRadius : "inherit",
    });

    const half = (across * Math.min(Math.max(width, 5), 100)) / 200;
    const slant = (tall / 2) * Math.tan((lean * Math.PI) / 180);
    const reach = half / Math.cos((lean * Math.PI) / 180) + slant;
    const band = document.createElement("span");
    band.className = "absolute inset-y-0";
    Object.assign(band.style, {
      left: `${across / 2 - reach}px`,
      width: `${reach * 2}px`,
      opacity: `${strength}`,
      background: getBand(color, half),
    });
    surface.append(band);
    const travel = across / 2 + reach;
    const run = band.animate(
      {
        transform: [`translateX(${-travel}px)`, `translateX(${travel}px)`],
      },
      { duration: Math.max(duration, 1), easing: glide, fill: "both" },
    );
    run.onfinish = () => band.remove();
  }

  useTrigger({
    root,
    trigger,
    interval: Math.max(interval, shortestWait),
    replay,
    onPlay: play,
    onStop: () => stage.current?.replaceChildren(),
  });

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
        className="pointer-events-none absolute z-10 overflow-hidden print:hidden"
      />
    </div>
  );
}
