"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/** The ring is this many pieces, one hue each. */
const pieces = 24;

/* A piece is a dash, and the whole ring is `pieces` units long. Moving the
   dashes together keeps the arc the same length and speed on every side. */
const styles = `
@keyframes prism-ring-travel {
  to { stroke-dashoffset: -${pieces}; }
}`;

export interface PrismRingButtonProps extends ComponentProps<"button"> {
  /** The hue the rainbow starts from. Any CSS colour. */
  color?: string;
  /** Length of the arc at rest, as a percentage of the ring. */
  arc?: number;
  /** Seconds per lap. */
  speed?: number;
  /** Ring width in pixels. */
  thickness?: number;
  /** Blur of the light on hover, in pixels. 0 turns it off. */
  glow?: number;
}

export function PrismRingButton({
  color = "var(--primary)",
  arc = 40,
  speed = 7,
  thickness = 2,
  glow = 9,
  type = "button",
  className,
  style,
  children,
  ref,
  onPointerDown,
  onPointerCancel,
  ...props
}: PrismRingButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [radius, setRadius] = useState(0);
  const [tapped, setTapped] = useState(false);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement);

  // The drawn border follows the button's own corners, whatever sets them, and
  // its light rests while the button is off screen.
  useEffect(() => {
    if (!button.current) return;
    const element = button.current;
    const resize = new ResizeObserver(() => {
      const corner = parseFloat(getComputedStyle(element).borderTopLeftRadius);
      // More than half the height would draw an ellipse.
      setRadius(
        Math.min(corner, element.offsetHeight / 2, element.offsetWidth / 2),
      );
    });
    const view = new IntersectionObserver((entries) =>
      element.toggleAttribute(
        "data-away",
        !entries[entries.length - 1].isIntersecting,
      ),
    );
    resize.observe(element);
    view.observe(element);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, [className]);

  // Touch has no hover, so a tap closes the ring for a moment.
  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(false), 1200);
    return () => clearTimeout(timer);
  }, [tapped]);

  const outline = {
    x: thickness / 2,
    y: thickness / 2,
    width: `calc(100% - ${thickness}px)`,
    height: `calc(100% - ${thickness}px)`,
    rx: Math.max(radius - thickness / 2, 0),
  } as CSSProperties;

  const lit = (pieces * arc) / 100;
  const ring = (width: number) =>
    Array.from({ length: pieces }, (_, index) => {
      // The arc fades toward its tail.
      const rest = index < lit ? Math.min((index + 1) / (lit * 0.6), 1) : 0;
      // A small overlap hides the joints.
      const dash = index < pieces - 1 ? 1.06 : 1;
      return (
        <rect
          key={index}
          pathLength={pieces}
          strokeWidth={width}
          strokeDasharray={`0 ${index} ${dash} ${pieces - index - dash}`}
          className="opacity-(--rest) transition-opacity duration-300 ease-(--ease) group-focus-visible:opacity-100 group-enabled:group-hover:opacity-100 group-data-tapped:opacity-100 motion-reduce:transition-none"
          style={
            {
              ...outline,
              "--rest": rest,
              stroke: `oklch(from var(--prism) clamp(0.62, l, 0.78) max(c, 0.17) calc(h + ${(index * 360) / pieces}))`,
              // The gap fills from the head of the arc around to its tail.
              transitionDelay: `${Math.max(index - lit, 0) * 14}ms`,
            } as CSSProperties
          }
        />
      );
    });
  const travel =
    "animate-[prism-ring-travel_var(--lap)_linear_infinite] stroke-(--prism) group-data-away:[animation-play-state:paused] motion-reduce:animate-none pointer-coarse:animate-none";

  return (
    <>
      <style href="prism-ring-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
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
          { "--prism": color, "--lap": `${speed}s`, ...style } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-card px-7 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {glow > 0 && (
          <svg
            aria-hidden
            fill="none"
            className="pointer-events-none invisible absolute inset-0 -z-10 size-full overflow-visible opacity-0 transition-[opacity,visibility] duration-500 ease-(--ease) group-focus-visible:visible group-focus-visible:opacity-80 group-enabled:group-hover:visible group-enabled:group-hover:opacity-80 group-data-tapped:visible group-data-tapped:opacity-80 motion-reduce:transition-none"
            style={{ filter: `blur(${glow}px)` }}
          >
            {/* Wider than the ring, because the blur thins it out. */}
            <g className={travel}>{ring(thickness + glow)}</g>
          </svg>
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <svg
          aria-hidden
          fill="none"
          className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible"
        >
          <rect
            strokeWidth={thickness}
            className="stroke-border"
            style={outline}
          />
          <g className={travel}>{ring(thickness)}</g>
        </svg>
        {children}
      </button>
    </>
  );
}
