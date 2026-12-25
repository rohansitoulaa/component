"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

/** How long the pull of a tap lasts, in seconds. */
const tapTime = 0.6;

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

export interface MagnetLinesButtonProps extends ComponentProps<"button"> {
  /** Distance between the lines, in pixels. */
  spacing?: number;
  /** Length of a line, in pixels. */
  length?: number;
  /** How close the pointer must come before the lines turn, in pixels. */
  reach?: number;
  /** How strongly the pointer bends the field. 1 is normal. */
  strength?: number;
}

export function MagnetLinesButton({
  spacing = 11,
  length = 8,
  reach = 60,
  strength = 1,
  type = "button",
  disabled,
  className,
  children,
  ref,
  ...props
}: MagnetLinesButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<SVGSVGElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  // Any closer and there would be more lines than a browser can draw.
  const pitch = Math.max(spacing || 0, 4);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const svg = field.current;
    const words = label.current;
    if (!element || !svg || !words) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let lines: { x: number; y: number; path: SVGPathElement }[] = [];
    let width = 0;
    let height = 0;
    /** The pointer as a magnetic pole. Its charge fades with distance. */
    const pole = { x: 0, y: 0, charge: 0 };
    const goal = { x: 0, y: 0, charge: 0 };
    const speed = { x: 0, y: 0, charge: 0 };
    /** Seconds left of the pull of a tap. */
    let left = 0;

    /** The direction of the field: a bar magnet lying along the button, plus
        the pointer. */
    function sample(x: number, y: number) {
      let fieldX = 0;
      let fieldY = 0;
      const poles = [
        { x: -width * 0.12, y: height / 2, charge: 1 },
        { x: width * 1.12, y: height / 2, charge: -1 },
        { ...pole, charge: -1.4 * strength * pole.charge },
      ];
      for (const { x: poleX, y: poleY, charge } of poles) {
        const awayX = x - poleX;
        const awayY = y - poleY;
        const square = awayX * awayX + awayY * awayY + 30;
        fieldX += (awayX / square) * charge;
        fieldY += (awayY / square) * charge;
      }
      return Math.atan2(fieldY, fieldX);
    }

    function draw() {
      const far = Math.max(width * 0.32, 50);
      for (const { x, y, path } of lines) {
        const turn = sample(x, y);
        const close = Math.max(1 - Math.hypot(x - pole.x, y - pole.y) / far, 0);
        const pull = Math.min(Math.max(pole.charge, 0) * close, 1);
        const half = (length / 2) * (1 + 0.45 * pull);
        // Following the field from the middle to both ends bends the line.
        const end = (side: 1 | -1) => {
          const next = sample(
            x + Math.cos(turn) * half * side,
            y + Math.sin(turn) * half * side,
          );
          return `${(x + Math.cos(next) * half * side).toFixed(1)} ${(y + Math.sin(next) * half * side).toFixed(1)}`;
        };
        path.setAttribute("d", `M${end(-1)}Q${x} ${y} ${end(1)}`);
        path.style.opacity = (0.34 + 0.66 * pull).toFixed(2);
      }
    }

    function step(seconds: number) {
      if (left > 0) {
        left -= seconds;
        if (left <= 0) goal.charge = 0;
      }
      let moving = left > 0;
      for (const key of ["x", "y", "charge"] as const) {
        speed[key] +=
          ((goal[key] - pole[key]) * 150 - speed[key] * 19) * seconds;
        pole[key] += speed[key] * seconds;
        const scale = key === "charge" ? 60 : 1;
        moving ||=
          Math.abs(speed[key]) * scale > 1.5 ||
          Math.abs(goal[key] - pole[key]) * scale > 0.3;
      }
      if (!moving) {
        Object.assign(pole, goal);
        speed.x = speed.y = speed.charge = 0;
      }
      draw();
      return moving;
    }

    const loop = createLoop(element, step);

    /** Fills the button with lines and leaves the label clear. */
    function build() {
      if (!svg || !words) return;
      width = svg.clientWidth;
      height = svg.clientHeight;
      const from = words.offsetLeft - 7;
      const to = words.offsetLeft + words.offsetWidth + 7;
      const columns = Math.max(Math.floor((width - 8) / pitch), 1);
      const rows = Math.max(Math.floor((height - 6) / pitch), 1);
      lines = [];
      for (let column = 0; column < columns; column++) {
        const x = width / 2 + (column - (columns - 1) / 2) * pitch;
        if (x > from && x < to) continue;
        for (let row = 0; row < rows; row++) {
          const y = height / 2 + (row - (rows - 1) / 2) * pitch;
          const path = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path",
          );
          lines.push({ x, y, path });
        }
      }
      svg.replaceChildren(...lines.map(({ path }) => path));
      draw();
    }

    const isStill = () => reducedMotion.matches || element.matches(":disabled");

    /** Moves the pole there, or starts it there if it was off. */
    function aim(x: number, y: number, charge: number) {
      if (pole.charge === 0) Object.assign(pole, { x, y });
      Object.assign(goal, { x, y, charge });
      left = 0;
      loop.start();
    }
    function release() {
      if (goal.charge === 0) return;
      goal.charge = 0;
      loop.start();
    }
    /** What the lines do without a pointer: keyboard focus still pulls them. */
    function rest() {
      if (!element?.matches(":focus-visible") || isStill()) return release();
      // Twice the pull, because the lines all stand at a distance.
      if (goal.charge !== 2) aim(width / 2, height / 2, 2);
    }
    function track(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      // Nothing is measured while the button is off screen.
      if (!element || !loop.isOnScreen() || isStill()) return release();
      const box = element.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const gap = Math.hypot(
        Math.max(-x, x - box.width, 0),
        Math.max(-y, y - box.height, 0),
      );
      if (gap > reach) rest();
      else aim(x, y, 1 - (gap / Math.max(reach, 1)) * 0.8);
    }
    function press(event: PointerEvent) {
      if (!element || isStill()) return;
      if (event.pointerType === "touch") {
        const box = element.getBoundingClientRect();
        aim(event.clientX - box.left, event.clientY - box.top, 1);
        left = tapTime;
      }
      // A kick, which shows as a short tug on the lines.
      speed.charge += 14;
      loop.start();
    }
    // A mouse click focuses the button too, and must not end its pull.
    function focus() {
      if (element?.matches(":focus-visible")) rest();
    }
    const fieldsets = watchFieldsets(element, release);
    const resize = new ResizeObserver(build);
    resize.observe(element);
    resize.observe(words);
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("blur", release);
    document.documentElement.addEventListener("pointerleave", rest);
    element.addEventListener("pointerdown", press);
    element.addEventListener("focus", focus);
    element.addEventListener("blur", release);
    return () => {
      loop.destroy();
      fieldsets.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", track);
      window.removeEventListener("blur", release);
      document.documentElement.removeEventListener("pointerleave", rest);
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("focus", focus);
      element.removeEventListener("blur", release);
    };
  }, [pitch, length, reach, strength, disabled]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-14 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border bg-card px-14 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale,border-color] duration-(--duration) ease-(--ease) select-none enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[border-color] motion-reduce:duration-150",
        className,
      )}
    >
      <svg
        ref={field}
        aria-hidden
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        className="pointer-events-none absolute inset-0 size-full stroke-primary"
      />
      <span ref={label} className="relative inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
