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

/** Plays once in view or when `replay` changes, but never off screen
    or with reduced motion. */
function useTrigger({
  root,
  trigger,
  replay,
  onPlay,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  trigger: "view" | "manual";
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

    return () => {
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

/** How far strength 1 moves it, in pixels. */
const reach = 9;
/** Swings in one shake. */
const swings = 5;
/** Shakes at once, at most. They add up. */
const mostShakes = 3;

type Direction = "every" | "down" | "sideways";

/** Swings that start and end in place and die out quickly, the first one down. */
function getFrames(size: number, direction: Direction, width: number) {
  const steps = 40;
  const side = Math.random() < 0.5 ? -1 : 1;
  // The corners rise a third as far as the frame moves, whatever its width.
  const angle = Math.atan(size / 3 / Math.max(width / 2, 1)) * side;
  return Array.from({ length: steps + 1 }, (_, index): Keyframe => {
    const time = index / steps;
    const force = Math.exp(-4 * time) * (1 - time);
    const wave = (speed: number) =>
      Math.sin(time * swings * speed * Math.PI * 2) * force;
    const x = direction === "down" ? 0 : wave(1.3) * size * side;
    const y = direction === "sideways" ? 0 : wave(1) * size;
    const turn = direction === "every" ? wave(0.8) * angle : 0;
    return {
      transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(5)}rad)`,
    };
  });
}

export interface ImpactShakeProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, or only `replay`. */
  trigger?: "view" | "manual";
  /** How hard it shakes. 1 is normal, 3 the most. */
  strength?: number;
  /** How long until it is still, in milliseconds. 1000 at most. */
  duration?: number;
  /** The way it swings. */
  direction?: "every" | "down" | "sideways";
  /** The wait before it shakes, so it goes when something lands. */
  delay?: number;
  /** Change it to shake once more, whatever the trigger. */
  replay?: string | number;
}

export function ImpactShake({
  trigger = "view",
  strength = 1,
  duration = 500,
  direction = "every",
  delay = 0,
  replay,
  className,
  children,
  ref,
  ...props
}: ImpactShakeProps) {
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const shakes = useRef(new Set<Animation>());

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function finish(shake: Animation) {
    shake.cancel();
    shakes.current.delete(shake);
    if (shakes.current.size > 0 || !root.current) return;
    root.current.style.overflowX = "";
    root.current.style.overflowY = "";
  }

  function play() {
    const frame = root.current;
    const inside = content.current;
    if (!frame || !inside || shakes.current.size >= mostShakes) return;
    const size = Math.min(Math.max(strength, 0), 3) * reach;

    // Against the edge of the page it is cut off there, so the page never
    // gets wider or longer.
    const page = document.documentElement;
    const box = frame.getBoundingClientRect();
    const pageEnd = page.getBoundingClientRect().top + page.scrollHeight;
    const spare = size * 1.5;
    if (box.left < spare || box.right + spare > page.clientWidth) {
      frame.style.overflowX = "clip";
    }
    if (box.bottom + spare > pageEnd) frame.style.overflowY = "clip";

    // Added to a shake that is still going, so a second hit doesn't jump.
    const shake = inside.animate(getFrames(size, direction, box.width), {
      duration: Math.min(Math.max(duration, 1), 1000),
      delay,
      composite: "add",
    });
    shakes.current.add(shake);
    shake.onfinish = () => finish(shake);
  }

  useTrigger({
    root,
    trigger,
    replay,
    onPlay: play,
    onStop: () => shakes.current.forEach((shake) => finish(shake)),
  });

  return (
    <div {...props} ref={root} className={cn("min-w-0", className)}>
      <div ref={content} className="h-full">
        {children}
      </div>
    </div>
  );
}
