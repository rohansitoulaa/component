"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface SlideTextButtonProps extends ComponentProps<"button"> {
  /** The label. */
  children: React.ReactNode;
  /** What slides in on hover, focus and tap. The same label when left out. */
  hoverLabel?: React.ReactNode;
  /** Which way the labels travel. */
  direction?: "up" | "down";
  /** How long the labels take to swap, in milliseconds. */
  duration?: number;
}

export function SlideTextButton({
  children,
  hoverLabel = children,
  direction = "up",
  duration,
  type = "button",
  className,
  style,
  onPointerDown,
  onPointerCancel,
  ...props
}: SlideTextButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);
  const up = direction === "up";
  const slide =
    "col-start-1 row-start-1 inline-flex h-full items-center justify-center gap-2 transition-[translate] duration-[var(--swap-time,var(--duration))] ease-(--ease) motion-reduce:translate-none! motion-reduce:transition-opacity motion-reduce:duration-150";

  // Touch has no hover, so a tap shows the second label for a moment.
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
      style={
        {
          "--swap-time": duration === undefined ? undefined : `${duration}ms`,
          ...style,
        } as React.CSSProperties
      }
      onPointerDown={(event) => {
        const off = event.currentTarget.matches(":disabled");
        if (event.pointerType !== "mouse" && !off) setTaps(taps + 1);
        onPointerDown?.(event);
      }}
      onPointerCancel={(event) => {
        setTaps(0);
        onPointerCancel?.(event);
      }}
      className={cn(
        "group inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-primary px-6 text-base font-semibold whitespace-nowrap text-primary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <span className="grid h-full overflow-hidden">
        <span
          className={cn(
            slide,
            // With reduced motion the labels change places with a fade.
            "motion-reduce:group-focus-visible:opacity-0 motion-reduce:group-enabled:group-hover:opacity-0 motion-reduce:group-data-tapped:opacity-0",
            up
              ? "group-focus-visible:-translate-y-full group-enabled:group-hover:-translate-y-full group-data-tapped:-translate-y-full"
              : "group-focus-visible:translate-y-full group-enabled:group-hover:translate-y-full group-data-tapped:translate-y-full",
          )}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={cn(
            slide,
            up ? "translate-y-full" : "-translate-y-full",
            "motion-reduce:opacity-0 motion-reduce:group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100 motion-reduce:group-data-tapped:opacity-100",
            "group-focus-visible:translate-y-0 group-enabled:group-hover:translate-y-0 group-data-tapped:translate-y-0",
          )}
        >
          {hoverLabel}
        </span>
      </span>
    </button>
  );
}
