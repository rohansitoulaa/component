"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface CubeFlipButtonProps extends ComponentProps<"button"> {
  /** The first face. Screen readers always hear this one. */
  children: React.ReactNode;
  /** The second face, turned into view on hover, keyboard focus and tap. */
  flipTo: React.ReactNode;
  /** Which way the cube rolls. */
  direction?: "up" | "down";
  /** How long a turn takes, in milliseconds. */
  duration?: number;
  /** Viewing distance in pixels. Lower values look deeper. */
  perspective?: number;
}

/* A face sits half the button's height from the centre of the cube. CSS can't
   move something along z by a share of its own height, so this turns the
   element to look along z, moves it along y, and turns it back. */
const forward = "rotateX(90deg) translateY(50%) rotateX(-90deg)";
const back = "rotateX(90deg) translateY(-50%) rotateX(-90deg)";

export function CubeFlipButton({
  children,
  flipTo,
  direction = "up",
  duration,
  perspective = 640,
  type = "button",
  className,
  style,
  onPointerDown,
  onPointerCancel,
  ...props
}: CubeFlipButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);
  const turn = direction === "up" ? 90 : -90;
  const face =
    "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 rounded-[min(var(--radius),0.5rem)] px-6 backface-hidden motion-reduce:[transform:none]!";

  // Touch has no hover, so a tap shows the second face for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  return (
    <button
      {...props}
      type={type}
      data-tapped={taps > 0 || undefined}
      onPointerDown={(event) => {
        const off = event.currentTarget.matches(":disabled");
        if (event.pointerType !== "mouse" && !off) setTaps(taps + 1);
        onPointerDown?.(event);
      }}
      onPointerCancel={(event) => {
        setTaps(0);
        onPointerCancel?.(event);
      }}
      style={
        {
          "--cube-rest": `${back} rotateX(0deg)`,
          "--cube-turned": `${back} rotateX(${turn}deg)`,
          "--turn-time": duration === undefined ? undefined : `${duration}ms`,
          perspective,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "group inline-flex h-12 cursor-pointer rounded-[min(var(--radius),0.5rem)] text-base font-semibold whitespace-nowrap transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <span className="grid grow [transform:var(--cube-rest)] transition-transform duration-[var(--turn-time,calc(var(--duration)*2.5))] ease-(--ease) transform-3d group-focus-visible:[transform:var(--cube-turned)] group-enabled:group-hover:[transform:var(--cube-turned)] group-data-tapped:[transform:var(--cube-turned)] motion-reduce:[transform:none]!">
        <span
          className={cn(face, "bg-secondary text-secondary-foreground")}
          style={{ transform: forward }}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={cn(
            face,
            "bg-primary text-primary-foreground",
            // With reduced motion the second face fades in over the first.
            "motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100 motion-reduce:group-data-tapped:opacity-100",
          )}
          style={{ transform: `rotateX(${-turn}deg) ${forward}` }}
        >
          {flipTo}
        </span>
      </span>
    </button>
  );
}
