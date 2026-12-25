"use client";

import {
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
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

/* Flashing can cause seizures from three flashes a second. A slice jumps out
   and back twice at most in one run, and runs start at least this many
   milliseconds apart, so no spot changes more often than that. */
const shortestGap = 1200;

function between(low: number, high: number) {
  return low + Math.random() * (high - low);
}

/** Cuts the height into bands of uneven size, in percent. */
function getBands(count: number) {
  const sizes = Array.from({ length: count }, () => between(0.5, 1.6));
  const total = sizes.reduce((sum, size) => sum + size, 0);
  let top = 0;
  return sizes.map((size) => {
    const from = top;
    top += (size / total) * 100;
    return { from, to: top };
  });
}

/** One slice: in place, out, back, and for most of them once more. */
function getFrames(reach: number): Keyframe[] {
  const jump = () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    return `translateX(${between(0.3, 1) * reach * side}px)`;
  };
  const home = "translateX(0px)";
  const first = between(0, 0.2);
  const second = between(0.5, 0.7);
  const again = Math.random() < 0.7;
  return [
    { offset: 0, transform: home },
    { offset: first, transform: jump() },
    { offset: first + between(0.12, 0.25), transform: home },
    { offset: second, transform: again ? jump() : home },
    { offset: second + between(0.1, 0.25), transform: home },
    { offset: 1, transform: home },
  ].map((frame) => ({ ...frame, easing: "step-end" }));
}

export interface GlitchProps extends Omit<ComponentProps<"span">, "children"> {
  /** Words or a picture. */
  children: ReactNode;
  /** What sets it off: coming into view, the pointer, or a timer. */
  trigger?: "view" | "hover" | "interval";
  /** How long the picture is broken, in milliseconds. 1500 at most. */
  duration?: number;
  /** How far the slices jump. 1 is normal. */
  strength?: number;
  /** How many slices it breaks into, from 2 to 16. */
  slices?: number;
  /** The time between two runs on a timer, in milliseconds. 2000 at least. */
  interval?: number;
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function Glitch({
  children,
  trigger = "view",
  duration = 700,
  strength = 1,
  slices = 7,
  interval = 5000,
  replay,
  className,
  ref,
  ...props
}: GlitchProps) {
  const root = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const lastStart = useRef(-Infinity);
  const lastReplay = useRef(replay);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

  const finish = useEffectEvent(() => {
    stage.current?.replaceChildren();
    if (content.current) content.current.style.opacity = "";
  });

  const play = useEffectEvent(() => {
    const whole = content.current;
    const cover = stage.current;
    const now = performance.now();
    if (!whole || !cover || now - lastStart.current < shortestGap) return;
    // A picture that is still loading would break into nothing.
    if ([...whole.querySelectorAll("img")].some((img) => !img.complete)) return;

    lastStart.current = now;
    const box = whole.getBoundingClientRect();
    const reach = Math.min(box.width * 0.12, box.height * 0.3) * strength;
    const split = Math.min(Math.max(box.height * 0.03, 1.5), 5);
    // Near the edge of the window the slices are cut off there, so the page
    // never gets wider.
    const { clientWidth } = document.documentElement;
    const tight = box.left < reach + 8 || box.right + reach + 8 > clientWidth;
    cover.style.overflowX = tight ? "clip" : "";

    const count = Math.round(Math.min(Math.max(slices, 2), 16));
    const layers = getBands(count).map(({ from, to }) => {
      const slice = document.createElement("span");
      slice.className = "absolute inset-0";
      slice.style.clipPath = `inset(${from}% -50% ${100 - to}% -50%)`;
      slice.style.filter = `drop-shadow(${split}px 0 var(--primary)) drop-shadow(${-split}px 0 var(--destructive))`;
      const copy = whole.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[id]").forEach((node) => {
        node.removeAttribute("id");
      });
      copy.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
        img.decoding = "sync";
      });
      slice.append(copy);
      return slice;
    });
    // Copied first, because the copies must stay visible.
    whole.style.opacity = "0";
    cover.replaceChildren(...layers);

    const time = Math.min(Math.max(duration, 100), 1500);
    const runs = layers.map((layer) =>
      layer.animate(getFrames(reach), { duration: time }),
    );
    runs[0].onfinish = () => finish();
  });

  const getInterval = useEffectEvent(
    () => Math.max(interval, 2000) * between(0.8, 1.2),
  );

  useLayoutEffect(() => {
    const box = root.current;
    if (!box || reducedMotion) return;

    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onScreen = false;
    let shownOnce = false;

    function update() {
      clearTimeout(timer);
      if (!onScreen || document.hidden) {
        finish();
        return;
      }
      if (trigger === "view" && !shownOnce) {
        shownOnce = true;
        play();
      }
      if (trigger === "interval") {
        timer = setTimeout(() => {
          play();
          update();
        }, getInterval());
      }
    }

    const observer = new IntersectionObserver((entries) => {
      const next = entries[entries.length - 1].isIntersecting;
      if (next === onScreen) return;
      onScreen = next;
      update();
    });
    observer.observe(box);
    document.addEventListener("visibilitychange", update, { signal });
    if (trigger === "view") {
      // A picture that arrives late still gets its turn. Load doesn't bubble.
      const onLoad = (event: Event) => {
        if (onScreen && content.current?.contains(event.target as Node)) play();
      };
      box.addEventListener("load", onLoad, { signal, capture: true });
    }
    if (trigger === "hover") {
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
      clearTimeout(timer);
      observer.disconnect();
      finish();
    };
  }, [trigger, reducedMotion]);

  useLayoutEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    if (!reducedMotion) play();
  }, [replay, reducedMotion]);

  return (
    <span
      {...props}
      ref={root}
      className={cn("relative isolate inline-block max-w-full", className)}
    >
      <span ref={content} className="block print:opacity-100!">
        {children}
      </span>
      {/* The broken copies. The real one stays in place for screen readers. */}
      <span
        ref={stage}
        aria-hidden
        inert
        className="pointer-events-none absolute inset-0 select-none print:hidden"
      />
    </span>
  );
}
