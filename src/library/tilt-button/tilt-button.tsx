"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  type ComponentProps,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils";

const spring = { type: "spring", stiffness: 260, damping: 18 } as const;
const snap = { type: "spring", stiffness: 700, damping: 30 } as const;

export interface TiltButtonProps extends ComponentProps<"button"> {
  /** The steepest angle, reached at the edges, in degrees. */
  maxTilt?: number;
  /** Distance to the viewer in pixels. Lower values look more dramatic. */
  perspective?: number;
  /** Size while hovered. 1 leaves it unchanged. */
  hoverScale?: number;
  /** A soft light under the pointer. */
  glare?: boolean;
  /** Styles the visible button, which tilts. The clickable area stays still. */
  className?: string;
}

export function TiltButton({
  maxTilt = 18,
  perspective = 500,
  hoverScale = 1.04,
  glare = true,
  type = "button",
  disabled,
  className,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  ...props
}: TiltButtonProps) {
  const reducedMotion = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(1);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const light = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, white, transparent 65%)`;

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || event.currentTarget.matches(":disabled")) return;
    if (event.pointerType !== "mouse" || event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    glareX.set(x * 100);
    glareY.set(y * 100);
    animate(rotateX, (0.5 - y) * 2 * maxTilt, spring);
    animate(rotateY, (x - 0.5) * 2 * maxTilt, spring);
    animate(scale, hoverScale, spring);
  }

  function settle(nextScale: number) {
    if (reducedMotion) return;
    animate(rotateX, 0, snap);
    animate(rotateY, 0, snap);
    animate(scale, nextScale, snap);
  }

  const flatten = useEffectEvent(() => settle(1));
  useEffect(() => {
    if (disabled) flatten();
  }, [disabled]);

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      style={{ perspective, ...style }}
      onPointerMove={(event) => {
        tilt(event);
        onPointerMove?.(event);
      }}
      onPointerLeave={(event) => {
        settle(1);
        onPointerLeave?.(event);
      }}
      onPointerDown={(event) => {
        if (!event.currentTarget.matches(":disabled")) settle(0.96);
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        settle(1);
        onPointerUp?.(event);
      }}
      className="group inline-flex has-[>.w-full]:w-full cursor-pointer outline-none select-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      <motion.span
        style={{ rotateX, rotateY, scale }}
        className={cn(
          "relative isolate inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-lg bg-primary px-6 text-base font-semibold whitespace-nowrap text-primary-foreground shadow-[0_1px_2px_color-mix(in_oklab,color-mix(in_oklab,var(--primary)_40%,black)_40%,transparent)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring",
          className,
        )}
      >
        {/* The light lies under the label, so it never covers it. */}
        {glare && (
          <motion.span
            aria-hidden
            style={{ backgroundImage: light }}
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-(--duration) ease-(--ease) group-enabled:group-hover:opacity-15 motion-reduce:hidden"
          />
        )}
        {children}
      </motion.span>
    </button>
  );
}
