"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/* --slide-fill-rest is 1 with the water below the button and 0 with it above,
   so one number moves both the level and the wave. The wave only travels while
   the level changes, which leaves nothing running once it is full or empty.
   The mask is a strip of wave with solid water under it. */
const styles = `
@property --slide-fill-rest {
  syntax: "<number>";
  inherits: false;
  initial-value: 1;
}
.slide-fill-water {
  --travel: calc(var(--slide-fill-wave) + 26px);
  --lift: calc(-20px - var(--lead, 0px));
  mask:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 10' preserveAspectRatio='none'%3E%3Cpath d='M0 5C10 0 20 0 30 5S50 10 60 5V10H0Z'/%3E%3C/svg%3E")
      calc((1 - var(--slide-fill-rest)) * 170px + var(--lead, 0px) * 5)
      calc(var(--slide-fill-rest) * (100% + var(--travel)) + var(--lift)) / 60px
      var(--slide-fill-wave) repeat-x,
    linear-gradient(#000 0 0) 0
      calc(var(--slide-fill-rest) * (26px - 100%) + var(--lift) + var(--slide-fill-wave) - 0.5px) /
      100% 200% no-repeat;
}`;

const fills = {
  primary: "bg-primary text-primary-foreground",
  foreground: "bg-foreground text-background",
  destructive: "bg-destructive text-destructive-foreground",
};

/** Laid out exactly like the button, so both labels fall on the same spot. */
const water =
  "slide-fill-water pointer-events-none absolute inset-0 inline-grid [place-content:inherit] [place-items:inherit] p-[inherit] transition-[--slide-fill-rest] duration-[calc(var(--slide-fill-time)*0.5)] ease-[cubic-bezier(0.45,0.05,0.35,1)] group-focus-visible:duration-(--slide-fill-time) group-enabled:group-hover:duration-(--slide-fill-time) group-data-tapped:duration-(--slide-fill-time) [--slide-fill-rest:1] group-focus-visible:[--slide-fill-rest:0] group-enabled:group-hover:[--slide-fill-rest:0] group-data-tapped:[--slide-fill-rest:0] motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150! motion-reduce:[mask:none]! motion-reduce:group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100 motion-reduce:group-data-tapped:opacity-100";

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
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);

  // Touch has no hover, so a tap fills the button for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  return (
    <>
      <style href="slide-fill-button" precedence="component">
        {styles}
      </style>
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
            "--slide-fill-time": `${duration}ms`,
            "--slide-fill-wave": `${waveHeight}px`,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative inline-grid h-12 cursor-pointer overflow-hidden rounded-lg bg-secondary px-7 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* A paler wave runs just ahead, under the label. */}
        <span
          aria-hidden
          className={cn(
            water,
            fills[fill],
            "opacity-20 [--lead:5px] motion-reduce:hidden",
          )}
        />
        <span className="relative inline-flex items-center justify-center gap-2">
          {children}
        </span>
        {/* The filled button lies on top and is uncovered, so the label changes
            colour exactly where the water passes. */}
        <span aria-hidden className={cn(water, fills[fill])}>
          <span className="inline-flex items-center justify-center gap-2">
            {children}
          </span>
        </span>
      </button>
    </>
  );
}
