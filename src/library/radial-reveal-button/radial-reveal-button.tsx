"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/* Registering the size lets it animate on its own, while the centre of the
   circle jumps straight to the pointer. */
const styles = `
@property --radial-size {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}`;

const fills = {
  primary: "bg-primary text-primary-foreground",
  foreground: "bg-foreground text-background",
  destructive: "bg-destructive text-destructive-foreground",
};

export interface RadialRevealButtonProps extends ComponentProps<"button"> {
  /** The colour that spreads. The label changes to match. */
  fill?: "primary" | "foreground" | "destructive";
  /** How long the colour takes to spread, in milliseconds. */
  duration?: number;
}

export function RadialRevealButton({
  fill = "primary",
  duration,
  type = "button",
  className,
  style,
  children,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerCancel,
  onFocus,
  ...props
}: RadialRevealButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);

  // Touch has no hover, so a tap plays the effect for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  function placeAtPointer(event: React.PointerEvent<HTMLButtonElement>) {
    const { style, lastElementChild } = event.currentTarget;
    // Half spread, the circle turns around where it is. 142% covers the button.
    const size = parseFloat(
      getComputedStyle(lastElementChild!).getPropertyValue("--radial-size"),
    );
    if (size > 5 && size < 142) return;
    const box = event.currentTarget.getBoundingClientRect();
    style.setProperty("--radial-x", `${event.clientX - box.left}px`);
    style.setProperty("--radial-y", `${event.clientY - box.top}px`);
  }

  return (
    <>
      <style href="radial-reveal-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        type={type}
        data-tapped={taps > 0 || undefined}
        style={
          {
            "--spread-time":
              duration === undefined ? undefined : `${duration}ms`,
            ...style,
          } as React.CSSProperties
        }
        onPointerEnter={(event) => {
          placeAtPointer(event);
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          placeAtPointer(event);
          onPointerLeave?.(event);
        }}
        onPointerDown={(event) => {
          const off = event.currentTarget.matches(":disabled");
          if (event.pointerType !== "mouse" && !off) {
            placeAtPointer(event);
            setTaps(taps + 1);
          }
          onPointerDown?.(event);
        }}
        onPointerCancel={(event) => {
          setTaps(0);
          onPointerCancel?.(event);
        }}
        onFocus={(event) => {
          if (!event.currentTarget.matches(":hover")) {
            event.currentTarget.style.setProperty("--radial-x", "50%");
            event.currentTarget.style.setProperty("--radial-y", "50%");
          }
          onFocus?.(event);
        }}
        className={cn(
          "group relative inline-grid h-12 cursor-pointer overflow-hidden rounded-lg bg-secondary px-6 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {children}
        </span>
        {/* The filled button lies on top and is uncovered, so the label changes
            colour exactly where the fill passes. 150% reaches every corner from
            any point inside. */}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 inline-grid [place-content:inherit] [place-items:inherit] p-[inherit] [clip-path:circle(var(--radial-size,0%)_at_var(--radial-x,50%)_var(--radial-y,50%))] transition-[--radial-size] duration-[var(--spread-time,calc(var(--duration)*2))] ease-(--ease) group-focus-visible:[--radial-size:150%] group-enabled:group-hover:[--radial-size:150%] group-data-tapped:[--radial-size:150%] motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:[clip-path:none] motion-reduce:group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100 motion-reduce:group-data-tapped:opacity-100",
            fills[fill],
          )}
        >
          <span className="inline-flex items-center justify-center gap-2">
            {children}
          </span>
        </span>
      </button>
    </>
  );
}
