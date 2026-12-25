"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

/** Distance between two points of the surface, in pixels. */
const gap = 5;
/** How fast a wave travels, in pixels per second. */
const waveSpeed = 210;

type Drop = { x: number; y: number; vx: number; vy: number; size: number };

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

export interface WaterButtonProps extends ComponentProps<"button"> {
  /** How full the button is, from 0 to 1. */
  level?: number;
  /** How strongly the water reacts. 1 is normal. */
  force?: number;
  /** How quickly the water calms down. Higher values settle sooner. */
  damping?: number;
}

export function WaterButton({
  level = 0.46,
  force = 1,
  damping = 2.4,
  type = "button",
  className,
  children,
  ref,
  ...props
}: WaterButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const pool = useRef<SVGSVGElement>(null);
  const surfaceLine = useRef<SVGPathElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const svg = pool.current;
    const shine = surfaceLine.current;
    if (!element || !svg || !shine) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const [back, front, spray] = svg.querySelectorAll("path");
    let width = 0;
    let height = 0;
    /** The surface: how far each point is above its rest, and its speed. */
    let rise = new Float32Array(2);
    let speed = new Float32Array(2);
    let drops: Drop[] = [];
    let last: { x: number; time: number } | null = null;

    /** Water at rest isn't a ruled line. */
    const rest = (x: number) =>
      height * (1 - level) +
      Math.sin((x / (width || 1)) * Math.PI * 2.6 + 0.6) * 1.4;

    function draw() {
      const count = rise.length;
      const trace = (lift: number, shift: number, share: number) => {
        const points: string[] = [];
        for (let index = 0; index < count; index++) {
          // The far side of the pool copies the near side, late and smaller.
          const from = Math.max(index - shift, 0);
          const x = index * gap;
          const y = rest(x + shift * 22) - lift - rise[from] * share;
          points.push(`${x} ${Math.max(y, 1).toFixed(1)}`);
        }
        return `M${points.join("L")}`;
      };
      const floor = `V${height}H0Z`;
      const surface = trace(0, 0, 1);
      back.setAttribute("d", trace(3, 3, 0.7) + floor);
      front.setAttribute("d", surface + floor);
      shine?.setAttribute("d", surface);
      spray.setAttribute(
        "d",
        drops
          .map(({ x, y, size }) => {
            const arc = `a${size} ${size} 0 1 0`;
            return `M${x - size} ${y}${arc} ${size * 2} 0${arc} ${-size * 2} 0`;
          })
          .join(""),
      );
    }

    /** Changes the speed of the surface around `x`. */
    function push(x: number, reach: number, by: (from: number) => number) {
      const first = Math.max(Math.floor((x - reach * 2) / gap), 0);
      const end = Math.min(Math.ceil((x + reach * 2) / gap), rise.length - 1);
      for (let index = first; index <= end; index++) {
        const from = (index * gap - x) / reach;
        speed[index] += by(from) * Math.exp(-from * from) * force;
      }
    }

    function step(seconds: number) {
      const count = rise.length;
      // Short steps, because a wave may not cross a whole gap in one.
      const parts = 4;
      const time = seconds / parts;
      const pull = (waveSpeed / gap) ** 2;
      for (let part = 0; part < parts; part++) {
        for (let index = 0; index < count; index++) {
          const left = rise[Math.max(index - 1, 0)];
          const right = rise[Math.min(index + 1, count - 1)];
          speed[index] +=
            ((left + right - 2 * rise[index]) * pull -
              rise[index] * 14 -
              speed[index] * damping) *
            time;
        }
        for (let index = 0; index < count; index++) {
          rise[index] += speed[index] * time;
        }
      }
      let liveliest = 0;
      for (let index = 0; index < count; index++) {
        liveliest = Math.max(
          liveliest,
          Math.abs(rise[index]) * 8,
          Math.abs(speed[index]),
        );
      }
      drops = drops.filter((drop) => {
        drop.vy += 620 * seconds;
        drop.x += drop.vx * seconds;
        drop.y += drop.vy * seconds;
        const landed = drop.vy > 0 && drop.y > rest(drop.x);
        if (landed) push(drop.x, 7, () => -26);
        return !landed;
      });
      const moving = liveliest > 4 || drops.length > 0;
      if (!moving) {
        rise.fill(0);
        speed.fill(0);
      }
      draw();
      return moving;
    }

    const loop = createLoop(element, step);

    /** A click: the water is pushed down and throws drops. */
    function splash(x: number) {
      push(x, 13, () => -330);
      push(x - 26, 9, () => 130);
      push(x + 26, 9, () => 130);
      for (let index = 0; index < 5; index++) {
        const lean = index - 2 + (Math.random() - 0.5) * 0.8;
        drops.push({
          x: x + lean * 4,
          y: rest(x) - 2,
          vx: lean * 34,
          vy: (-105 - Math.random() * 65) * Math.sqrt(force),
          size: 1.2 + Math.random() * 1.3,
        });
      }
      drops = drops.slice(-15);
      loop.start();
    }

    /** A drag: the whole pool leans, and piles up on one side. */
    function slosh(by: number) {
      for (let index = 0; index < rise.length; index++) {
        speed[index] += (index / (rise.length - 1) - 0.5) * by * force;
      }
      loop.start();
    }

    /** A swipe: a small bow wave ahead of the pointer and a dip behind it. */
    function wake(x: number, by: number) {
      push(x, 15, (from) => from * by);
      loop.start();
    }

    const isStill = () => reducedMotion.matches || element.matches(":disabled");
    const toX = (event: PointerEvent) =>
      event.clientX - element.getBoundingClientRect().left;

    function move(event: PointerEvent) {
      if (isStill()) return;
      const x = toX(event);
      if (last && event.timeStamp > last.time) {
        const pace = ((x - last.x) / (event.timeStamp - last.time)) * 1000;
        const by = Math.min(Math.max(pace, -900), 900);
        if (event.buttons) slosh(by * 0.16);
        else wake(x, by * 0.13);
      }
      last = { x, time: event.timeStamp };
    }
    function leave() {
      last = null;
    }
    function down(event: PointerEvent) {
      if (event.button !== 0 || isStill()) return;
      last = { x: toX(event), time: event.timeStamp };
      splash(last.x);
    }
    function click(event: MouseEvent) {
      // From the keyboard or assistive tech, so no press came before it.
      if (event.detail === 0 && !isStill()) splash(width / 2);
    }
    function focus() {
      if (element?.matches(":focus-visible") && !isStill()) slosh(150);
    }

    const resize = new ResizeObserver(() => {
      width = svg.clientWidth;
      height = svg.clientHeight;
      const count = Math.max(Math.ceil(width / gap) + 1, 2);
      if (count !== rise.length) {
        rise = new Float32Array(count);
        speed = new Float32Array(count);
      }
      draw();
    });
    resize.observe(element);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointerdown", down);
    element.addEventListener("click", click);
    element.addEventListener("focus", focus);
    return () => {
      loop.destroy();
      resize.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("click", click);
      element.removeEventListener("focus", focus);
    };
  }, [level, force, damping]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      className={cn(
        "relative isolate inline-flex h-12 cursor-pointer touch-pan-y items-center justify-center gap-2 overflow-hidden rounded-lg border border-primary/50 px-7 text-base font-semibold whitespace-nowrap text-foreground transition-[scale,border-color] duration-(--duration) ease-(--ease) select-none enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[border-color] motion-reduce:duration-150",
        className,
      )}
    >
      <svg
        ref={pool}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full fill-primary"
      >
        <path fillOpacity={0.14} />
        <path fillOpacity={0.24} />
        <path fillOpacity={0.32} />
      </svg>
      {/* The bright surface line fades out in the middle, behind the label. */}
      <svg
        aria-hidden
        fill="none"
        className="pointer-events-none absolute inset-0 -z-10 size-full mask-[linear-gradient(to_right,#000_10px,rgb(0_0_0/0.12)_32px,rgb(0_0_0/0.12)_calc(100%-32px),#000_calc(100%-10px))] stroke-primary"
      >
        <path ref={surfaceLine} strokeWidth={1.5} strokeOpacity={0.8} />
      </svg>
      {children}
    </button>
  );
}
