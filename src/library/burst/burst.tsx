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

/** The part of the page that can be drawn on without adding a scrollbar. */
function getRoom(element: Element) {
  const page = document.documentElement;
  const room = {
    left: 0,
    right: page.clientWidth,
    bottom: page.getBoundingClientRect().top + page.scrollHeight,
  };
  let parent = element.parentElement;
  for (; parent && parent !== document.body; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (!/auto|scroll/.test(overflowX + overflowY)) continue;
    const box = parent.getBoundingClientRect();
    const left = box.left + parent.clientLeft;
    const top = box.top + parent.clientTop;
    room.left = Math.max(room.left, left);
    room.right = Math.min(room.right, left + parent.clientWidth);
    room.bottom = Math.min(
      room.bottom,
      top - parent.scrollTop + parent.scrollHeight,
    );
  }
  return room;
}

/** The box round everything inside, up to `end`. The wrapper can be wider. */
function getContentBox(root: HTMLElement, end: Element) {
  const range = document.createRange();
  range.setStart(root, 0);
  range.setEndBefore(end);
  return range.getBoundingClientRect();
}

/** Quick at first, but slow enough to see the lines stretch and pull in. */
const easeOut = "cubic-bezier(0.33, 1, 0.68, 1)";

/** Lines and dots in one burst, at most. */
const mostPieces = 40;
/** Bursts in the air at once, at most. */
const mostBursts = 3;

/** A point on the edge of a box, measured from its middle. `turn` goes from 0
    to 1, clockwise from the top left corner. */
function getEdgePoint(turn: number, width: number, height: number) {
  // Roots give the short sides more than their share, so they aren't bare.
  const wide = Math.sqrt(width);
  const tall = Math.sqrt(height);
  let left = turn * 2 * (wide + tall);
  if (left < wide) return { x: (left / wide - 0.5) * width, y: -height / 2 };
  left -= wide;
  if (left < tall) return { x: width / 2, y: (left / tall - 0.5) * height };
  left -= tall;
  if (left < wide) return { x: (0.5 - left / wide) * width, y: height / 2 };
  left -= wide;
  return { x: -width / 2, y: (0.5 - left / tall) * height };
}

export interface BurstProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, the pointer, or only `replay`. */
  trigger?: "view" | "hover" | "manual";
  /** How many lines and dots shoot out. 40 at most. */
  count?: number;
  /** How far they fly, in pixels. */
  spread?: number;
  /** How long they fly, in milliseconds. */
  duration?: number;
  /** The wait before they set off, so they go when something lands. */
  delay?: number;
  /** Only lines, only dots, or both by turns. */
  pieces?: "both" | "lines" | "dots";
  /** Any CSS colour. */
  color?: string;
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function Burst({
  trigger = "view",
  count = 18,
  spread = 44,
  duration = 700,
  delay = 0,
  pieces = "both",
  color = "var(--primary)",
  replay,
  className,
  children,
  ref,
  ...props
}: BurstProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function play() {
    const outer = root.current;
    const sky = stage.current;
    if (!outer || !sky || sky.childElementCount >= mostBursts) return;
    const frame = outer.getBoundingClientRect();
    const box = getContentBox(outer, sky);
    const halfWidth = box.width / 2;
    const halfHeight = box.height / 2;
    if (!halfWidth || !halfHeight) return;

    const room = getRoom(outer);
    // Something around it may be scaled.
    const zoom = outer.offsetWidth / frame.width;
    const total = Math.round(Math.min(Math.max(count, 1), mostPieces));
    const group = document.createElement("span");
    const flights: Animation[] = [];

    for (let index = 0; index < total; index++) {
      const turn = (index + 0.5) / total;
      const { x, y } = getEdgePoint(turn, box.width, box.height);
      // Straight out from the sides, and slanted towards the corners.
      const slope = Math.atan2(y / halfHeight ** 2, x / halfWidth ** 2);
      const [right, down] = [Math.cos(slope), Math.sin(slope)];
      const pageX = box.left + halfWidth + x;
      const pageY = box.top + halfHeight + y;
      const isDot = pieces === "dots" || (pieces === "both" && index % 2 === 1);
      const far = Math.min(
        spread * (isDot || index % 4 === 0 ? 1 : 0.75),
        right > 0.01 ? (room.right - 6 - pageX) / right : Infinity,
        right < -0.01 ? (room.left + 6 - pageX) / right : Infinity,
        down > 0.01 ? (room.bottom - 6 - pageY) / down : Infinity,
      );
      if (far < 8) continue;

      const piece = document.createElement("span");
      const length = isDot ? 6 : Math.min(far * 0.6, 34);
      const thickness = isDot ? 6 : 3;
      piece.className = "absolute rounded-full opacity-0";
      Object.assign(piece.style, {
        left: `${(pageX - frame.left) * zoom}px`,
        top: `${(pageY - frame.top) * zoom - thickness / 2}px`,
        width: `${length}px`,
        height: `${thickness}px`,
        background: color,
        transformOrigin: "0 50%",
      });
      group.append(piece);

      const at = (distance: number, size: number) =>
        `rotate(${slope}rad) translateX(${distance}px) scale${isDot ? "" : "X"}(${size})`;
      flights.push(
        piece.animate(
          [
            { opacity: 1, transform: at(-6, 0.3) },
            { opacity: 1, transform: at(far * 0.4, 1), offset: 0.6 },
            // A line is pulled in from behind, so it leaves as it came.
            { opacity: 1, transform: at(far, 0) },
          ],
          { duration: Math.max(duration, 1), delay, easing: easeOut },
        ),
      );
    }

    sky.append(group);
    const last = flights.at(-1);
    if (last) last.onfinish = () => group.remove();
    else group.remove();
  }

  useTrigger({
    root,
    trigger,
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
      {/* Behind the content, so the lines come out from under its edge. */}
      <div
        ref={stage}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 print:hidden"
      />
    </div>
  );
}
