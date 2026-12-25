"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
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

/* Hides a drawing from the server until it can be drawn, so it never shows
   first and then vanishes. It comes back by itself when the script doesn't
   arrive. */
const styles = `
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-line-draw="waiting"] svg { animation: line-draw-wait 4s step-end; }
}
@media print {
  [data-line-draw] svg { opacity: 1 !important; }
}
@keyframes line-draw-wait { from { opacity: 0; } to { opacity: 1; } }
`;

/** Slow at both ends of a line, as a hand is. */
const hand = "cubic-bezier(0.45, 0, 0.25, 1)";
const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
/** How long an old drawing takes to fade before the next, in milliseconds. */
const leaveTime = 140;
/** Lines that get a turn of their own. In a busier picture the rest come with
    the last one. */
const mostTurns = 200;

const drawable =
  "path, line, polyline, polygon, circle, ellipse, rect, text, image, use";
const unseen = "defs, clipPath, mask, marker, pattern, symbol";

/** Whether the styles above still hide the drawing. */
function isWaiting(svg: Element) {
  return svg
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === "line-draw-wait",
    );
}

/** What there is to draw, in order. Lines can be drawn, the rest fades in. */
function getParts(svg: Element) {
  return [...svg.querySelectorAll(drawable)]
    .filter((part) => !part.closest(unseen))
    .map((part) => {
      const style = getComputedStyle(part);
      const isLine =
        part instanceof SVGGeometryElement &&
        style.stroke !== "none" &&
        // A dashed line would lose its own dashes.
        style.strokeDasharray === "none";
      let length = isLine ? part.getTotalLength() : 0;
      if (isLine && style.vectorEffect === "non-scaling-stroke") {
        // Its dashes are measured on the screen.
        const { a = 1, b = 0, c = 0, d = 1 } = part.getScreenCTM() ?? {};
        length *= Math.max(Math.hypot(a, b), Math.hypot(c, d));
      }
      return {
        part,
        length,
        width: parseFloat(style.strokeWidth) || 0,
        opacity: style.opacity,
        fill: style.fill === "none" ? undefined : style.fillOpacity,
        // Roots keep a long outline from taking all the time.
        weight: length > 0 ? Math.sqrt(length) : 2,
      };
    });
}

type Part = ReturnType<typeof getParts>[number];

/** One part, hidden until `from` and complete at `to`, both from 0 to 1. */
function getFrames(
  { length, width, opacity, fill }: Part,
  from: number,
  to: number,
  backwards: boolean,
): Keyframe[] {
  if (length <= 0) {
    return [
      { offset: 0, opacity: 0 },
      { offset: from, opacity: 0, easing: easeOut },
      { offset: to, opacity },
      { offset: 1, opacity },
    ];
  }
  // Longer than the line, or its round end would show as a dot at the start.
  const away = length + width + 1;
  const dash = `${away}px ${away + width}px`;
  const hidden = `${backwards ? -away : away}px`;
  const frames: Keyframe[] = [
    { offset: 0, strokeDasharray: dash, strokeDashoffset: hidden },
    {
      offset: from,
      strokeDasharray: dash,
      strokeDashoffset: hidden,
      easing: hand,
    },
    { offset: to, strokeDasharray: dash, strokeDashoffset: "0px" },
    { offset: 1, strokeDasharray: dash, strokeDashoffset: "0px" },
  ];
  if (fill === undefined) return frames;
  // The colour comes once its outline is there.
  const late = Math.max(from, to - (to - from) * 0.25);
  return [
    ...frames,
    { offset: 0, fillOpacity: 0 },
    { offset: late, fillOpacity: 0 },
    { offset: Math.min(to + 0.12, 1), fillOpacity: fill },
    { offset: 1, fillOpacity: fill },
  ].sort((a, b) => Number(a.offset) - Number(b.offset));
}

export interface LineDrawProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, the pointer, or only `replay`. */
  trigger?: "view" | "hover" | "manual";
  /** How long the whole drawing takes, in milliseconds. */
  duration?: number;
  /** One line after the other, or all at once. */
  order?: "in turn" | "together";
  /** Draws every line from its other end. */
  backwards?: boolean;
  /** Change it to draw once more, whatever the trigger. */
  replay?: string | number;
}

export function LineDraw({
  trigger = "view",
  duration = 2400,
  order = "in turn",
  backwards = false,
  replay,
  className,
  children,
  ref,
  ...props
}: LineDrawProps) {
  const root = useRef<HTMLDivElement>(null);
  /** Keeps a drawing hidden until it is seen. */
  const holds = useRef<Animation[]>([]);
  const strokes = useRef<Animation[]>([]);
  /** It showed itself before the script came, so it isn't drawn again. */
  const shown = useRef(false);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function release() {
    holds.current.forEach((hold) => hold.cancel());
    holds.current = [];
  }

  function finish() {
    strokes.current.forEach((stroke) => stroke.cancel());
    strokes.current = [];
  }

  function draw() {
    if (shown.current) {
      shown.current = false;
      return;
    }
    const svgs = [...(root.current?.querySelectorAll("svg") ?? [])].filter(
      (svg) => !svg.parentElement?.closest("svg"),
    );
    // What is on screen fades as it is, before the first line starts.
    // Pausing one that was cancelled would bring it back.
    const old = strokes.current.filter(({ playState }) => playState !== "idle");
    old.forEach((stroke) => stroke.pause());
    const from = svgs.map((svg) => Number(getComputedStyle(svg).opacity));
    const visible = from.some((opacity) => opacity > 0);
    const delay = visible ? leaveTime : 0;
    // Read without the old drawing, which changes the same styles.
    const times = old.map((stroke) => stroke.currentTime);
    old.forEach((stroke) => stroke.cancel());
    const pictures = svgs.map(getParts);
    old.forEach((stroke, index) => {
      stroke.pause();
      stroke.currentTime = times[index];
    });
    release();

    const time = Math.max(duration, 1);
    strokes.current = pictures.flatMap((parts) => {
      const turns = parts.slice(0, mostTurns);
      const total = turns.reduce((sum, { weight }) => sum + weight, 0);
      let spent = 0;
      return parts.map((part, index) => {
        const start = order === "in turn" ? spent / total : 0;
        const share = order === "in turn" ? part.weight / total : 1;
        if (index < mostTurns - 1) spent += part.weight;
        // Never quite 0 or 1, so the offsets stay in order.
        const begin = Math.min(Math.max(start, 0.001), 0.99);
        const end = Math.min(begin + share, 0.999);
        return part.part.animate(
          getFrames(part, begin, Math.max(end, begin), backwards),
          { duration: time, delay },
        );
      });
    });
    if (visible) {
      const fades = svgs.map((svg, index) =>
        svg.animate(
          { opacity: [from[index], 0] },
          { duration: delay, easing: easeOut },
        ),
      );
      // All kept, so a third start takes over from here and clears them too.
      strokes.current = [...old, ...strokes.current, ...fades];
      fades[0].onfinish = () => old.forEach((stroke) => stroke.cancel());
    }
  }

  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const svgs = [...box.querySelectorAll("svg")];
    shown.current = box.dataset.lineDraw === "waiting" && !svgs.some(isWaiting);
    box.dataset.lineDraw = "ready";
    if (reducedMotion || trigger !== "view" || shown.current) return;
    holds.current = svgs.map((svg) =>
      svg.animate({ opacity: [0, 0] }, { fill: "both" }),
    );
    return () => {
      holds.current.forEach((hold) => hold.cancel());
      holds.current = [];
    };
  }, [trigger, reducedMotion]);

  useTrigger({ root, trigger, replay, onPlay: draw, onStop: finish });

  return (
    <>
      <style href="line-draw" precedence="component">
        {styles}
      </style>
      <div
        {...props}
        ref={root}
        data-line-draw={trigger === "view" ? "waiting" : "ready"}
        className={cn("min-w-0", className)}
      >
        {children}
      </div>
    </>
  );
}
