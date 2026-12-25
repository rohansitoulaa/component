"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };
type Box = { width: number; height: number; radius: number };

/** Where each thread leaves the button, counted from the nearest edge point,
    and how early it lets go: 1 holds on to the full reach. */
const strands = [
  { offset: 0, hold: 1, base: 11, tip: 3.4 },
  { offset: -20, hold: 0.94, base: 9, tip: 2.6 },
  { offset: 21, hold: 0.9, base: 9, tip: 2.8 },
  { offset: -42, hold: 0.8, base: 7, tip: 2.2 },
  { offset: 45, hold: 0.74, base: 7, tip: 2 },
];

const reachOut = { pull: 240, drag: 21 };
const recoil = { pull: 380, drag: 15 };
const follow = { pull: 160, drag: 24 };
const whip = { pull: 210, drag: 11 };

/** How long the threads stay out after a tap or keyboard focus, in seconds. */
const burstTime = 0.4;

/** A point that is pulled to its target and swings past it. */
function createSpring() {
  const at = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  return {
    at,
    jump(to: Point) {
      Object.assign(at, to);
      speed.x = speed.y = 0;
    },
    /** Says whether it is still moving. */
    move(to: Point, { pull, drag }: typeof recoil, seconds: number) {
      for (const axis of ["x", "y"] as const) {
        speed[axis] +=
          ((to[axis] - at[axis]) * pull - speed[axis] * drag) * seconds;
        at[axis] += speed[axis] * seconds;
      }
      return (
        Math.hypot(speed.x, speed.y) > 4 ||
        Math.hypot(to.x - at.x, to.y - at.y) > 0.3
      );
    },
  };
}

/**
 * Calls `step` on every frame until it returns false. It waits while the
 * element is off screen or the tab is hidden.
 */
function createLoop(element: Element, step: (seconds: number) => boolean) {
  let frame = 0;
  let last = 0;
  let active = false;
  let onScreen = true;

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    active = step(seconds);
    frame = active ? requestAnimationFrame(tick) : 0;
  }
  function update() {
    const run = active && onScreen && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", update);

  return {
    isOnScreen: () => onScreen,
    start() {
      active = true;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    },
  };
}

/** The point on the button's outline closest to `from`, and the way out. */
function findEdge(from: Point, { width, height, radius }: Box) {
  const inner = {
    x: Math.min(Math.max(from.x, radius), width - radius),
    y: Math.min(Math.max(from.y, radius), height - radius),
  };
  let out = { x: from.x - inner.x, y: from.y - inner.y };
  let gap = Math.hypot(out.x, out.y);
  if (gap < 0.01) {
    // Deep inside, so it leaves by the closest side.
    const sides = [
      { gap: from.x, x: -1, y: 0 },
      { gap: width - from.x, x: 1, y: 0 },
      { gap: from.y, x: 0, y: -1 },
      { gap: height - from.y, x: 0, y: 1 },
    ];
    const side = sides.reduce((a, b) => (b.gap < a.gap ? b : a));
    return {
      x: from.x + side.x * side.gap,
      y: from.y + side.y * side.gap,
      out: { x: side.x, y: side.y },
      gap: -side.gap,
    };
  }
  out = { x: out.x / gap, y: out.y / gap };
  gap -= radius;
  return {
    x: inner.x + out.x * radius,
    y: inner.y + out.y * radius,
    out,
    gap,
  };
}

/** One thread: wide where it leaves the button, thin in the middle, with a
    drop at its end. */
function drawThread(
  { root, middle, end, out }: Record<"root" | "middle" | "end" | "out", Point>,
  base: number,
  tip: number,
  reach: number,
  box: Box,
) {
  const length = Math.hypot(end.x - root.x, end.y - root.y);
  if (length < 1) return "";
  const along = { x: (end.x - root.x) / length, y: (end.y - root.y) / length };
  // Pointing back into the button, where nobody can see it.
  if (along.x * out.x + along.y * out.y < 0) return "";

  const side = { x: -along.y, y: along.x };
  const edge = { x: -out.y, y: out.x };
  // Short threads are round bumps. They thin out and bend as they stretch.
  const stretch = Math.min(length / 22, 1);
  const bend = {
    x: (root.x + end.x) / 2 + (middle.x - (root.x + end.x) / 2) * stretch,
    y: (root.y + end.y) / 2 + (middle.y - (root.y + end.y) / 2) * stretch,
  };
  /** The narrowest part: halfway up a thread, at the top of a bump. */
  const waist = {
    x: end.x + (bend.x - end.x) * stretch,
    y: end.y + (bend.y - end.y) * stretch,
  };
  const neck = Math.max(
    base * (0.62 - 0.38 * stretch) * (1 - length / (reach * 1.3)),
    0.8,
  );
  const drop = Math.min(base * 0.5 * (1 - stretch) + tip * stretch, length);
  const rise = Math.min(length * 0.3, 12);
  const tilt = (Math.atan2(side.y, side.x) * 180) / Math.PI;

  const at = (from: Point, by: Point, far: number, up = 0) =>
    `${(from.x + by.x * far + out.x * up).toFixed(1)} ${(from.y + by.y * far + out.y * up).toFixed(1)}`;
  /** The base follows the outline, also around a corner. */
  const foot = (far: number) => {
    const point = findEdge(
      {
        x: root.x + edge.x * far + out.x * 8,
        y: root.y + edge.y * far + out.y * 8,
      },
      box,
    );
    return at(point, point.out, -2);
  };

  return (
    `M${foot(-base)}` +
    `C${at(root, edge, -base * 0.3, rise)} ${at(waist, side, -neck)} ${at(end, side, -drop)}` +
    `A${drop} ${drop * Math.max(stretch, 0.3)} ${tilt} 0 1 ${at(end, side, drop)}` +
    `C${at(waist, side, neck)} ${at(root, edge, base * 0.3, rise)} ${foot(base)}Z`
  );
}

/** Calls `stop` when a fieldset around the button turns it off. The button's
    own `disabled` prop doesn't change then. */
function watchFieldsets(button: Element, stop: () => void) {
  const observer = new MutationObserver(() => {
    if (button.matches(":disabled")) stop();
  });
  let fieldset = button.closest("fieldset");
  while (fieldset) {
    observer.observe(fieldset, {
      attributes: true,
      attributeFilter: ["disabled"],
    });
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null;
  }
  return observer;
}

export interface VenomButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** How far the threads stretch before they let go, in pixels. */
  reach?: number;
  /** How many threads reach out, from 1 to 5. */
  threads?: number;
  /** To change the colour, set a background and the same fill, such as `bg-primary fill-primary`. */
  className?: string;
}

export function VenomButton({
  radius,
  reach = 56,
  threads = 5,
  type = "button",
  disabled,
  className,
  children,
  ref,
  style,
  ...props
}: VenomButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const liquid = useRef<SVGPathElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const path = liquid.current;
    if (!element || !path || disabled) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const lines = strands.slice(0, threads).map((strand) => ({
      ...strand,
      root: createSpring(),
      middle: createSpring(),
      end: createSpring(),
      out: { x: 0, y: -1 },
      /** Grows while the edge swells under the pointer. */
      girth: 1,
      resting: true,
    }));
    /** The pointer in the window, while it is close enough to matter. */
    let pointer: Point | null = null;
    let burst = 0;
    let time = 0;
    let box: Box = { width: 0, height: 0, radius: 0 };

    function measure() {
      if (!element) return;
      const { offsetWidth: width, offsetHeight: height } = element;
      const corner = parseFloat(getComputedStyle(element).borderTopLeftRadius);
      box = { width, height, radius: Math.min(corner, height / 2, width / 2) };
    }

    function step(seconds: number) {
      if (!element || !path) return false;
      time += seconds;
      burst = Math.max(burst - seconds, 0);
      let moving = burst > 0;
      let drawn = "";

      const frame = element.getBoundingClientRect();
      const from = pointer && {
        x: pointer.x - frame.left,
        y: pointer.y - frame.top,
      };
      const near = from && findEdge(from, box);
      if (near && near.gap > reach) pointer = null;

      lines.forEach((line, index) => {
        let root: Point | null = null;
        let target: Point | null = null;
        let girth = 1;

        if (burst > 0) {
          // Spread around the outline, each its own length.
          const turn = (index / lines.length) * Math.PI * 2 - 1.2;
          const edge = findEdge(
            {
              x: box.width / 2 + Math.cos(turn) * box.width,
              y: box.height / 2 + Math.sin(turn) * box.height * 2,
            },
            box,
          );
          const length =
            Math.min(reach, 30) * (0.7 + 0.3 * Math.cos(index * 4));
          root = edge;
          line.out = edge.out;
          target = {
            x: edge.x + edge.out.x * length,
            y: edge.y + edge.out.y * length,
          };
        } else if (from && near && near.gap <= reach * line.hold) {
          const edge = findEdge(
            {
              x: near.x + near.out.x * 14 - near.out.y * line.offset,
              y: near.y + near.out.y * 14 + near.out.x * line.offset,
            },
            box,
          );
          root = edge;
          line.out = edge.out;
          if (near.gap > 3) {
            // Holding on around the pointer, never quite still.
            const spread = line.offset / 9 + Math.sin(time * 2 + index);
            target = {
              x: from.x - near.out.y * spread,
              y: from.y + near.out.x * spread,
            };
          } else if (index === 0) {
            // Under the pointer the edge only swells.
            const swell = 5 + Math.sin(time * 3);
            girth = 2.2;
            target = {
              x: edge.x + edge.out.x * swell,
              y: edge.y + edge.out.y * swell,
            };
          }
          moving = true;
        }

        if (root && line.resting) {
          line.root.jump(root);
          line.middle.jump(root);
          line.end.jump(root);
          line.resting = false;
        }
        if (line.resting) return;
        line.girth += (girth - line.girth) * Math.min(seconds * 10, 1);

        // Two short steps keep the springs steady on slow screens.
        for (let half = 0; half < 2; half++) {
          const { root: base, middle, end } = line;
          if (root) base.move(root, follow, seconds / 2);
          const back = !target;
          const busy = end.move(
            target ?? base.at,
            back ? recoil : reachOut,
            seconds / 2,
          );
          const swinging = middle.move(
            {
              x: (base.at.x + end.at.x) / 2,
              y: (base.at.y + end.at.y) / 2,
            },
            whip,
            seconds / 2,
          );
          line.resting = back && !busy && !swinging;
        }
        if (line.resting) return;
        moving = true;
        drawn += drawThread(
          {
            root: line.root.at,
            middle: line.middle.at,
            end: line.end.at,
            out: line.out,
          },
          line.base * line.girth,
          line.tip,
          reach,
          box,
        );
      });

      path.setAttribute("d", drawn);
      return moving;
    }

    const loop = createLoop(element, step);

    function track(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      // Nothing is measured while the button is off screen.
      if (!element || !loop.isOnScreen() || element.matches(":disabled")) {
        return lose();
      }
      const { left, right, top, bottom } = element.getBoundingClientRect();
      const gap = Math.hypot(
        Math.max(left - event.clientX, event.clientX - right, 0),
        Math.max(top - event.clientY, event.clientY - bottom, 0),
      );
      if (gap > reach) {
        pointer = null;
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
      loop.start();
    }
    function lose() {
      pointer = null;
    }
    function lashOut() {
      if (reducedMotion.matches || element?.matches(":disabled")) return;
      burst = burstTime;
      loop.start();
    }
    function tap(event: PointerEvent) {
      if (event.pointerType === "touch") lashOut();
    }
    function focus() {
      if (element?.matches(":focus-visible")) lashOut();
    }

    const fieldsets = watchFieldsets(element, () => {
      pointer = null;
      burst = 0;
    });
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("blur", lose);
    document.documentElement.addEventListener("pointerleave", lose);
    element.addEventListener("pointerdown", tap);
    element.addEventListener("focus", focus);
    return () => {
      loop.destroy();
      fieldsets.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", track);
      window.removeEventListener("blur", lose);
      document.documentElement.removeEventListener("pointerleave", lose);
      element.removeEventListener("pointerdown", tap);
      element.removeEventListener("focus", focus);
      path.setAttribute("d", "");
    };
  }, [reach, threads, radius, disabled]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      style={{ borderRadius: radius, ...style }}
      className={cn(
        "relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground fill-foreground px-7 text-base font-semibold whitespace-nowrap text-background transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
      >
        <path ref={liquid} />
      </svg>
      {children}
    </button>
  );
}
