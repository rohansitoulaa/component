"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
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

/** Plays once in view, on hover or when `replay` changes, but never off screen
    or with reduced motion. */
function useTrigger({
  root,
  trigger,
  replay,
  onPlay,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  trigger: "view" | "hover" | "manual";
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

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        onScreen.current = entry.isIntersecting;
        if (!entry.isIntersecting) stop();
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
      observer.disconnect();
      onScreen.current = false;
      stop();
    };
  }, [root, trigger, reducedMotion]);

  useEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    if (!reducedMotion && onScreen.current) play();
  }, [replay, reducedMotion]);
}

type Point = readonly [x: number, y: number];

/** How many points an outline has. All have the same number, in the same
    directions from the middle, so any one can melt into any other. */
const pointCount = 120;
/** A corner is a turn of more than this, in radians. It stays sharp. */
const sharp = 0.3;

const wave = (turn: number) => turn * Math.PI * 2;

/** An outline from its distance to the middle, in each direction. */
function round(getRadius: (angle: number) => number): Point[] {
  return Array.from({ length: pointCount }, (_, index) => {
    const angle = wave(index / pointCount);
    const radius = getRadius(angle);
    return [
      50 + Math.cos(angle) * radius,
      50 + Math.sin(angle) * radius,
    ] as const;
  });
}

/** Straight sides between corners at these distances, the first one on top. */
function corners(...radii: number[]): Point[] {
  return radii.map((radius, index) => {
    const angle = wave(index / radii.length - 0.25);
    return [
      50 + Math.cos(angle) * radius,
      50 + Math.sin(angle) * radius,
    ] as const;
  });
}

const named = {
  circle: round(() => 50),
  square: round(
    (angle) => 50 / (Math.cos(angle) ** 10 + Math.sin(angle) ** 10) ** 0.1,
  ),
  triangle: [
    [50, 4],
    [100, 92],
    [0, 92],
  ],
  diamond: corners(50, 50, 50, 50),
  hexagon: corners(50, 50, 50, 50, 50, 50),
  star: corners(...Array.from({ length: 10 }, (_, i) => (i % 2 ? 25 : 50))),
  flower: round((angle) => 42 + 8 * Math.cos(angle * 6)),
  blob: round(
    (angle) => 43 + 5 * Math.sin(angle * 2 + 1) + 2 * Math.sin(angle * 3),
  ),
  heart: Array.from({ length: pointCount }, (_, index) => {
    const turn = wave(index / pointCount);
    const up =
      13 * Math.cos(turn) -
      5 * Math.cos(turn * 2) -
      2 * Math.cos(turn * 3) -
      Math.cos(turn * 4);
    return [
      50 + 50 * Math.sin(turn) ** 3,
      50 - ((up + 2.5) / 16) * 50,
    ] as const;
  }),
  drop: Array.from({ length: pointCount }, (_, index) => {
    const turn = wave(index / pointCount);
    return [
      50 + 48 * Math.sin(turn) * Math.sin(turn / 2) ** 1.6,
      50 - 50 * Math.cos(turn),
    ] as const;
  }),
} satisfies Record<string, readonly Point[]>;

/** The same shape with a point in each of the shared directions. */
function toOutline(shape: readonly Point[]) {
  const outline = Array.from({ length: pointCount }, (_, index): Point => {
    const angle = wave(index / pointCount);
    const [right, down] = [Math.cos(angle), Math.sin(angle)];
    let far = 0;
    shape.forEach(([x, y], corner) => {
      // Where a ray from the middle crosses this side.
      const [nextX, nextY] = shape[(corner + 1) % shape.length];
      const [sideX, sideY] = [nextX - x, nextY - y];
      const cross = right * sideY - down * sideX;
      if (Math.abs(cross) < 1e-9) return;
      const along = ((x - 50) * sideY - (y - 50) * sideX) / cross;
      const share = ((x - 50) * down - (y - 50) * right) / cross;
      if (share >= -1e-6 && share <= 1 + 1e-6) far = Math.max(far, along);
    });
    return [50 + right * far, 50 + down * far];
  });

  shape.forEach(([x, y], corner) => {
    const [beforeX, beforeY] = shape.at(corner - 1)!;
    const [nextX, nextY] = shape[(corner + 1) % shape.length];
    const turn =
      Math.atan2(nextY - y, nextX - x) - Math.atan2(y - beforeY, x - beforeX);
    if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < sharp) return;
    const angle = Math.atan2(y - 50, x - 50) / (Math.PI * 2);
    const nearest = Math.round(angle * pointCount + pointCount) % pointCount;
    outline[nearest] = [x, y];
  });
  return `polygon(${outline.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
}

const known = new Map<string, string>();

function getClip(shape: keyof typeof named | readonly Point[]) {
  if (typeof shape !== "string") return toOutline(shape);
  const clip = known.get(shape) ?? toOutline(named[shape]);
  known.set(shape, clip);
  return clip;
}

const morphing = "cubic-bezier(0.77, 0, 0.175, 1)";

type ShapeName =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon"
  | "star"
  | "flower"
  | "blob"
  | "heart"
  | "drop";

export interface ShapeMorphProps extends ComponentProps<"div"> {
  /** The shapes in order: names, or corners of your own as [x, y] in percent. */
  shapes?: readonly (ShapeName | readonly (readonly [number, number])[])[];
  /** View melts through all of them once, hover goes one further each time, and manual waits for `replay`. */
  trigger?: "view" | "hover" | "manual";
  /** How long one shape takes to become the next, in milliseconds. */
  duration?: number;
  /** How long each shape stays before the next, in milliseconds. */
  hold?: number;
  /** Change it to go through all of them once more, whatever the trigger. */
  replay?: string | number;
}

const someShapes = ["circle", "flower", "star", "heart"] as const;

export function ShapeMorph({
  shapes = someShapes,
  trigger = "view",
  duration = 700,
  hold = 350,
  replay,
  className,
  style,
  children,
  ref,
  ...props
}: ShapeMorphProps) {
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const started = useRef(replay);
  const reducedMotion = useReducedMotion();
  const last = Math.max(shapes.length - 1, 0);
  const [index, setIndex] = useState(0);
  // Without motion a tour is over at once.
  const at = reducedMotion && trigger === "view" ? last : Math.min(index, last);

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  /** Shows this shape, and the ones after it by turns. */
  function visit(next: number) {
    clearTimeout(timer.current);
    timer.current = undefined;
    setIndex(next);
    if (next >= last) return;
    timer.current = setTimeout(
      () => visit(next + 1),
      // The first one is mostly there already.
      next === 0 && at === 0 ? hold : duration + hold,
    );
  }

  function play() {
    const again = started.current !== replay;
    started.current = replay;
    if (trigger === "hover" && !again) {
      clearTimeout(timer.current);
      timer.current = undefined;
      setIndex((at + 1) % shapes.length);
    } else {
      visit(0);
    }
  }

  function stop() {
    // Out of sight the tour ends where it would have ended.
    if (timer.current === undefined) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    setIndex(last);
  }

  useTrigger({ root, trigger, replay, onPlay: play, onStop: stop });

  return (
    <div
      {...props}
      ref={root}
      aria-hidden={props["aria-hidden"] ?? (children ? undefined : true)}
      style={{
        // Transitions start from what is on screen, so any change is smooth.
        clipPath: shapes.length > 0 ? getClip(shapes[at]) : undefined,
        transition: reducedMotion
          ? undefined
          : `clip-path ${duration}ms ${morphing}`,
        ...style,
      }}
      className={cn(
        "grid aspect-square w-40 max-w-full place-items-center overflow-hidden bg-primary text-primary-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}
