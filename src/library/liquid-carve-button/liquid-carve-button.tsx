"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const fills = {
  primary: "bg-primary text-primary-foreground",
  foreground: "bg-foreground text-background",
  destructive: "bg-destructive text-destructive-foreground",
};
const outlines = {
  primary: "border-primary",
  foreground: "border-foreground",
  destructive: "border-destructive",
};

/** How long the hole stays after a tap or keyboard focus, in seconds. */
const tapTime = 0.5;
const sweepTime = 0.9;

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

/** A circle that turns into a drop: `stretch` 0 is round, 1 has a long tail.
    Its round end leads the way toward `turn`. */
function drawDrop(
  x: number,
  y: number,
  radius: number,
  stretch: number,
  turn: number,
) {
  const round = 0.5523;
  const thick = radius * (1 - 0.24 * stretch);
  const nose = radius * (1 + 0.12 * stretch);
  const tail = -radius * (1 + 1.25 * stretch);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const at = (along: number, side: number) =>
    `${(x + along * cos - side * sin).toFixed(1)} ${(y + along * sin + side * cos).toFixed(1)}`;
  const half = (side: 1 | -1) => ({
    nose: at(nose, side * thick * round),
    front: at(nose * round, side * thick),
    top: at(0, side * thick),
    back: at(tail * round, side * thick),
    tail: at(
      tail * (1 - 0.3 * stretch),
      side * thick * round * Math.max(1 - stretch, 0),
    ),
  });
  const upper = half(1);
  const lower = half(-1);
  return (
    `M${at(nose, 0)}C${upper.nose} ${upper.front} ${upper.top}` +
    `C${upper.back} ${upper.tail} ${at(tail, 0)}` +
    `C${lower.tail} ${lower.back} ${lower.top}` +
    `C${lower.front} ${lower.nose} ${at(nose, 0)}Z`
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

export interface LiquidCarveButtonProps extends ComponentProps<"button"> {
  /** The colour that gets carved. */
  fill?: "primary" | "foreground" | "destructive";
  /** Width of the hole at rest, in pixels. */
  size?: number;
  /** How quickly the hole catches up with the pointer. Higher values trail less. */
  stiffness?: number;
  /** How far the hole stretches while it moves. 0 keeps it round. */
  stretch?: number;
}

export function LiquidCarveButton({
  fill = "primary",
  size = 38,
  stiffness = 170,
  stretch = 1,
  type = "button",
  disabled,
  className,
  children,
  ref,
  ...props
}: LiquidCarveButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const face = useRef<HTMLSpanElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const layer = face.current;
    if (!element || !layer || disabled) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let open = false;
    /** Seconds left of a hole that no pointer is holding open. */
    let left = 0;
    let sweeping = false;
    let turn = 0;
    const goal = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    const speed = { x: 0, y: 0 };
    const radius = { at: 0, speed: 0 };
    const tail = { at: 0, speed: 0 };

    function step(seconds: number) {
      if (!element || !layer) return false;
      const { offsetWidth: width, offsetHeight: height } = element;
      if (left > 0) {
        left -= seconds;
        if (sweeping) {
          goal.x = width * (0.88 - 0.76 * Math.max(left / sweepTime, 0));
        }
        if (left <= 0) open = false;
      }

      // Two short steps keep the springs steady on slow screens.
      const time = seconds / 2;
      for (let half = 0; half < 2; half++) {
        for (const axis of ["x", "y"] as const) {
          speed[axis] +=
            ((goal[axis] - at[axis]) * stiffness -
              speed[axis] * 1.5 * Math.sqrt(stiffness)) *
            time;
          at[axis] += speed[axis] * time;
        }
        const pace = Math.hypot(speed.x, speed.y);
        if (pace > 12) turn = Math.atan2(speed.y, speed.x);
        const pull = Math.min(pace / 520, 1) * stretch;
        tail.speed += ((pull - tail.at) * 420 - tail.speed * 17) * time;
        tail.at += tail.speed * time;
        const wide = open ? size / 2 : 0;
        radius.speed += ((wide - radius.at) * 260 - radius.speed * 24) * time;
        radius.at += radius.speed * time;
      }

      if (!open && radius.at < 0.4) {
        radius.at = radius.speed = tail.at = tail.speed = 0;
        layer.style.clipPath = "";
        return false;
      }
      const drop = drawDrop(
        at.x,
        at.y,
        Math.max(radius.at, 0),
        Math.min(Math.max(tail.at, 0), 1.2),
        turn,
      );
      // Everything but the drop. The outer shape is bigger than the button, so
      // only the drop cuts.
      layer.style.clipPath = `path(evenodd, "M-200 -200H${width + 200}V${height + 200}H-200Z${drop}")`;
      return (
        left > 0 ||
        !open ||
        Math.hypot(speed.x, speed.y) > 2 ||
        Math.hypot(goal.x - at.x, goal.y - at.y) > 0.2 ||
        Math.abs(radius.speed) > 1 ||
        Math.abs(tail.speed) > 0.02 ||
        Math.abs(tail.at) > 0.01
      );
    }

    const loop = createLoop(element, step);
    const isStill = () => reducedMotion.matches || element.matches(":disabled");

    function aim(event: PointerEvent) {
      if (!element) return;
      const box = element.getBoundingClientRect();
      goal.x = event.clientX - box.left;
      goal.y = event.clientY - box.top;
    }
    /** Opens at the goal, unless a hole is still closing somewhere. */
    function carve(seconds: number) {
      if (radius.at === 0) {
        Object.assign(at, goal);
        speed.x = speed.y = 0;
      }
      open = true;
      sweeping = false;
      left = seconds;
      loop.start();
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || isStill()) return;
      aim(event);
      carve(0);
    }
    function close() {
      if (!open) return;
      open = false;
      left = 0;
      loop.start();
    }
    function leave(event: PointerEvent) {
      if (event.pointerType !== "touch") close();
    }
    function tap(event: PointerEvent) {
      if (event.pointerType !== "touch" || isStill()) return;
      aim(event);
      carve(tapTime);
    }
    function focus() {
      if (!element?.matches(":focus-visible") || isStill() || open) return;
      goal.x = element.offsetWidth * 0.12;
      goal.y = element.offsetHeight / 2;
      carve(sweepTime);
      sweeping = true;
    }

    const fieldsets = watchFieldsets(element, close);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointerdown", tap);
    element.addEventListener("focus", focus);
    return () => {
      loop.destroy();
      fieldsets.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointerdown", tap);
      element.removeEventListener("focus", focus);
      layer.style.clipPath = "";
    };
  }, [size, stiffness, stretch, disabled]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      className={cn(
        "relative inline-grid h-12 cursor-pointer rounded-lg px-7 text-base font-semibold whitespace-nowrap text-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      {/* Seen through the hole: the page, the outline and this label. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] border-2",
          outlines[fill],
        )}
      />
      <span className="inline-flex items-center justify-center gap-2">
        {children}
      </span>
      <span
        ref={face}
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 inline-grid [place-content:inherit] [place-items:inherit] rounded-[inherit] p-[inherit]",
          fills[fill],
        )}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </span>
    </button>
  );
}
