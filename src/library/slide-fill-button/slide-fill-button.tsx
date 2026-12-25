"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/* The water level and the wave's position are lengths, so both can animate.
   The wave only travels while the level changes, which leaves nothing running
   once the button is full or empty. */
const styles = `
@property --slide-fill-y {
  syntax: "<length>";
  inherits: false;
  initial-value: 100px;
}
@property --slide-fill-x {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
.slide-fill-water {
  --top: calc(var(--slide-fill-y) - var(--lead, 0px));
  mask:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 10' preserveAspectRatio='none'%3E%3Cpath d='M0 5C10 0 20 0 30 5S50 10 60 5V10H0Z'/%3E%3C/svg%3E")
      calc(var(--slide-fill-x) + var(--lead, 0px) * 5) var(--top) / 60px
      var(--slide-fill-wave) repeat-x,
    linear-gradient(#000 0 0) 0
      calc(var(--top) + var(--slide-fill-wave) - 0.5px) / 100% 200% no-repeat;
}`;

const fills = {
  primary: "bg-primary text-primary-foreground",
  foreground: "bg-foreground text-background",
  destructive: "bg-destructive text-destructive-foreground",
};

/** The level, from below the button to above it. `cqh` is the button's height. */
const level =
  "slide-fill-water absolute inset-0 [--slide-fill-x:0px] [--slide-fill-y:calc(100cqh+6px)] transition-[--slide-fill-x,--slide-fill-y] duration-(--slide-fill-time) ease-[cubic-bezier(0.45,0.05,0.35,1)] group-focus-visible:[--slide-fill-x:170px] group-focus-visible:[--slide-fill-y:-20px] group-enabled:group-hover:[--slide-fill-x:170px] group-enabled:group-hover:[--slide-fill-y:-20px] group-data-tapped:[--slide-fill-x:170px] group-data-tapped:[--slide-fill-y:-20px] motion-reduce:transition-none";

export interface SlideFillButtonProps extends ComponentProps<"button"> {
  /** The colour of the water. The label changes to match. */
  fill?: "primary" | "foreground" | "destructive";
  /** How long the water takes to rise, in milliseconds. */
  duration?: number;
  /** Height of the wave on top, in pixels. */
  waveHeight?: number;
}

export function SlideFillButton({
  fill = "primary",
  duration = 900,
  waveHeight = 9,
  type = "button",
  className,
  style,
  children,
  onPointerDown,
  onPointerCancel,
  ...props
}: SlideFillButtonProps) {
  const [tapped, setTapped] = useState(false);

  // Touch has no hover, so a tap fills the button for a moment.
  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(false), 1200);
    return () => clearTimeout(timer);
  }, [tapped]);

  return (
    <>
      <style href="slide-fill-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        type={type}
        data-tapped={tapped || undefined}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") setTapped(true);
          onPointerDown?.(event);
        }}
        onPointerCancel={(event) => {
          setTapped(false);
          onPointerCancel?.(event);
        }}
        style={
          {
            "--slide-fill-time": `${duration}ms`,
            "--slide-fill-wave": `${waveHeight}px`,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative inline-grid h-12 cursor-pointer overflow-hidden rounded-lg bg-secondary px-7 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* A paler wave runs just ahead, under the label. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 @container-[size]"
        >
          <span className={cn(level, fills[fill], "opacity-24 [--lead:5px]")} />
        </span>
        <span className="relative inline-flex items-center justify-center gap-2">
          {children}
        </span>
        {/* The filled button lies on top and is uncovered, so the label changes
            colour exactly where the water passes. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 @container-[size]"
        >
          <span className={cn(level, fills[fill], "grid place-items-center")}>
            <span className="inline-flex items-center justify-center gap-2">
              {children}
            </span>
          </span>
        </span>
      </button>
    </>
  );
}
