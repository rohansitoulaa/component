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

/** How quickly the layers catch up with the pointer. Higher is faster. */
const follow = 7;
/** How long the sway of `replay` takes, in milliseconds. */
const swayTime = 1800;

/** From 0 for the farthest layer to 1 for the nearest. */
function getDepth(layer: Element, index: number, count: number) {
  const own = parseFloat(layer.getAttribute("data-depth") ?? "");
  return Number.isFinite(own) ? own : count > 1 ? index / (count - 1) : 1;
}

export interface ParallaxProps extends ComponentProps<"div"> {
  /** What moves the layers. Pointer follows the scroll on touch screens. */
  trigger?: "scroll" | "pointer";
  /** How far the nearest layer moves to each side, in pixels. */
  distance?: number;
  /** Change it to sway once from side to side. */
  replay?: string | number;
}

export function Parallax({
  trigger = "scroll",
  distance = 24,
  replay,
  className,
  children,
  ref,
  ...props
}: ParallaxProps) {
  const root = useRef<HTMLDivElement>(null);
  const lastReplay = useRef(replay);
  const reach = useRef(distance);
  /** Set while it can move. */
  const controls = useRef<{ sway: () => void; update: () => void }>(undefined);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  useEffect(() => {
    const box = root.current;
    if (!box || reducedMotion) return;
    const controller = new AbortController();
    const { signal } = controller;
    const usesPointer =
      trigger === "pointer" && matchMedia("(hover: hover)").matches;
    /** Where the view is and where it is going, from -1 to 1. */
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let swayStart = -Infinity;
    let onScreen = false;
    let frame = 0;
    let last = 0;

    function place() {
      if (!box) return;
      const layers = [...box.children];
      layers.forEach((layer, index) => {
        if (!(layer instanceof HTMLElement || layer instanceof SVGElement)) {
          return;
        }
        const far = reach.current * getDepth(layer, index, layers.length);
        layer.style.transform = `translate3d(${(now.x * far).toFixed(2)}px, ${(now.y * far).toFixed(2)}px, 0)`;
      });
    }

    function step(time: number) {
      // A frame can carry a time from just before it was asked for.
      const seconds = Math.min(Math.max(time - last, 0) / 1000, 0.05);
      last = time;
      const swaying = Math.max(time - swayStart, 0) / swayTime;
      const sways = swaying < 1;
      // To one side, to the other, and home, starting and ending gently.
      const aside = sways
        ? Math.sin(swaying * Math.PI * 2) * Math.sin(swaying * Math.PI)
        : 0;
      const share = 1 - Math.exp(-follow * seconds);
      const left = goal.x + aside - now.x;
      const up = goal.y - now.y;
      now.x += left * (sways ? Math.min(share * 3, 1) : share);
      // Scrolling is followed at once. Lagging behind it looks like a fault.
      now.y += up * (usesPointer ? share : 1);
      const still = !sways && Math.abs(left) < 0.002 && Math.abs(up) < 0.002;
      place();
      frame = still || !onScreen ? 0 : requestAnimationFrame(step);
    }

    function start() {
      if (frame || !onScreen) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }

    function onScroll() {
      if (!box || !onScreen || usesPointer) return;
      const { top, height } = box.getBoundingClientRect();
      const middle = top + height / 2 - innerHeight / 2;
      const most = (innerHeight + height) / 2;
      goal.y = Math.min(Math.max(middle / most, -1), 1);
      start();
    }

    const observer = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      onScroll();
    });
    observer.observe(box);
    // Catches the scrolling of any box around it, not only of the page.
    document.addEventListener("scroll", onScroll, {
      signal,
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", onScroll, { signal });
    if (usesPointer) {
      box.addEventListener(
        "pointermove",
        (event) => {
          if (event.pointerType === "touch") return;
          const { left, top, width, height } = box.getBoundingClientRect();
          // Away from the pointer, as when the viewer leans over to look.
          goal.x = 1 - ((event.clientX - left) / width) * 2;
          goal.y = 1 - ((event.clientY - top) / height) * 2;
          start();
        },
        { signal },
      );
      box.addEventListener(
        "pointerleave",
        () => {
          goal.x = 0;
          goal.y = 0;
          start();
        },
        { signal },
      );
    }
    controls.current = {
      sway() {
        const time = performance.now();
        // A sway that is under way is finished first.
        if (!onScreen || time - swayStart < swayTime) return;
        swayStart = time;
        start();
      },
      update: start,
    };

    return () => {
      controls.current = undefined;
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const layer of box.children) {
        if (layer instanceof HTMLElement || layer instanceof SVGElement) {
          layer.style.transform = "";
        }
      }
    };
  }, [trigger, reducedMotion]);

  useEffect(() => {
    reach.current = distance;
    controls.current?.update();
  }, [distance]);

  useEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    controls.current?.sway();
  }, [replay]);

  return (
    <div
      {...props}
      ref={root}
      className={cn("relative isolate min-w-0 overflow-hidden", className)}
    >
      {children}
    </div>
  );
}
