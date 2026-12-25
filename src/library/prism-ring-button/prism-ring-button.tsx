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

/** The path the light follows. Its stroke is far wider than the ring, which is
    cut out around it in CSS. That way the ring has the button's own corners
    from the first paint, whatever sets them. */
const path = {
  width: "100%",
  height: "100%",
  rx: 12,
  strokeWidth: 28,
};
const ringShape =
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-border [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]";

export interface PrismRingButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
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
  radius,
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
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  // The light rests while the button is off screen.
  useEffect(() => {
    if (!button.current) return;
    const element = button.current;
    const view = new IntersectionObserver((entries) =>
      element.toggleAttribute(
        "data-away",
        !entries[entries.length - 1].isIntersecting,
      ),
    );
    view.observe(element);
    return () => view.disconnect();
  }, []);

  // Touch has no hover, so a tap closes the ring for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  const lit = (pieces * arc) / 100;
  const rainbow = Array.from({ length: pieces }, (_, index) => {
    // The arc fades toward its tail.
    const rest = index < lit ? Math.min((index + 1) / (lit * 0.6), 1) : 0;
    // A small overlap hides the joints.
    const dash = index < pieces - 1 ? 1.06 : 1;
    return (
      <rect
        key={index}
        pathLength={pieces}
        {...path}
        strokeDasharray={`0 ${index} ${dash} ${pieces - index - dash}`}
        className="opacity-(--rest) transition-opacity duration-300 ease-(--ease) group-focus-visible:opacity-100 group-enabled:group-hover:opacity-100 group-data-tapped:opacity-100 motion-reduce:transition-none"
        style={
          {
            "--rest": rest,
            // Firefox before 128 can't do this and draws the plain colour.
            stroke: `oklch(from var(--prism) clamp(0.62, l, 0.78) max(c, 0.17) calc(h + ${(index * 360) / pieces}))`,
            // The gap fills from the head of the arc around to its tail.
            transitionDelay: `${Math.max(index - lit, 0) * 14}ms`,
          } as CSSProperties
        }
      />
    );
  });
  const travel =
    "animate-[prism-ring-travel_var(--lap)_linear_infinite] stroke-(--prism) group-disabled:[animation-play-state:paused] group-data-away:[animation-play-state:paused] motion-reduce:animate-none pointer-coarse:animate-none";

  return (
    <>
      <style href="prism-ring-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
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
            "--prism": color,
            "--lap": `${speed}s`,
            borderRadius: radius,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-card px-7 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* The light around the ring: the same rainbow, blurred. The face covers
            its middle. */}
        {glow > 0 && (
          <span
            aria-hidden
            className="pointer-events-none invisible absolute inset-0 -z-10 opacity-0 transition-[opacity,visibility] duration-500 ease-(--ease) group-focus-visible:visible group-focus-visible:opacity-80 group-enabled:group-hover:visible group-enabled:group-hover:opacity-80 group-data-tapped:visible group-data-tapped:opacity-80 motion-reduce:transition-none rounded-[inherit]"
            style={{ filter: `blur(${glow}px)` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <svg fill="none" className="absolute inset-0 size-full">
                <g className={travel}>{rainbow}</g>
              </svg>
            </span>
          </span>
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <span aria-hidden className={ringShape} style={{ padding: thickness }}>
          <svg fill="none" className="absolute inset-0 size-full">
            <g className={travel}>{rainbow}</g>
          </svg>
        </span>
        {children}
      </button>
    </>
  );
}
