"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes neon-glow-spin {
  to { rotate: 1turn; }
}
@keyframes neon-glow-breathe {
  50% { opacity: 0.25; }
}`;

/** Six rings, sharpest first. Blur is a share of the glow size. */
const rings = [
  { blur: 0, opacity: 1, lap: 1, reverse: false },
  { blur: 0.06, opacity: 0.7, lap: 1.3, reverse: true },
  { blur: 0.2, opacity: 0.75, lap: 1.15, reverse: false },
  { blur: 0.4, opacity: 0.6, lap: 1.6, reverse: true },
  { blur: 0.7, opacity: 0.5, lap: 1.4, reverse: false },
  { blur: 1, opacity: 0.45, lap: 2, reverse: true },
];

/** How long the light takes to go out, in milliseconds. */
const fadeTime = 250;

function Ring({
  blur,
  opacity,
  lap,
  reverse,
  glow,
  speed,
}: (typeof rings)[number] & { glow: number; speed: number }) {
  return (
    <span
      style={{
        opacity,
        filter: blur ? `blur(${blur * glow}px)` : undefined,
      }}
      className={cn(
        "absolute inset-0 overflow-hidden rounded-[inherit]",
        blur > 0 &&
          "group-focus-visible:not-group-hover:animate-[neon-glow-breathe_1.6s_ease-in-out_3] motion-reduce:animate-none!",
      )}
    >
      <span
        style={{
          animationDuration: `${speed * lap}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
        className="absolute top-1/2 left-1/2 aspect-square w-[150%] -translate-1/2 animate-[neon-glow-spin_linear_infinite] bg-(--neon) bg-[conic-gradient(var(--neon-colors))] [animation-play-state:paused] group-enabled:group-hover:[animation-play-state:running] group-data-fading:[animation-play-state:running] group-data-tapped:[animation-play-state:running] motion-reduce:animate-none"
      />
    </span>
  );
}

export interface NeonGlowButtonProps extends ComponentProps<"button"> {
  /** The middle hue of the light. Any CSS colour. */
  color?: string;
  /** How far the other two hues sit from it, in degrees on the colour wheel. */
  hueSpread?: number;
  /** Blur of the widest ring, in pixels. */
  glow?: number;
  /** Seconds the fastest ring takes to turn once. */
  speed?: number;
}

export function NeonGlowButton({
  color = "var(--primary)",
  hueSpread = 60,
  glow = 20,
  speed = 3,
  type = "button",
  className,
  style,
  children,
  onPointerDown,
  onPointerLeave,
  onPointerCancel,
  ...props
}: NeonGlowButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);

  // The light keeps turning while it fades out.
  const [fading, setFading] = useState(false);

  // Touch has no hover, so a tap lights the button for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => {
      setTaps(0);
      setFading(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  useEffect(() => {
    if (!fading) return;
    const timer = setTimeout(() => setFading(false), fadeTime);
    return () => clearTimeout(timer);
  }, [fading]);

  // Kept bright and saturated enough to glow on a light page and a dark one.
  // Firefox before 128 can't do this and shows the plain colour instead.
  const hue = (shift: number) =>
    `oklch(from ${color} clamp(0.62, l, 0.78) max(c, 0.17) calc(h + ${shift}))`;

  return (
    <>
      <style href="neon-glow-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        type={type}
        data-tapped={taps > 0 || undefined}
        data-fading={fading || undefined}
        onPointerLeave={(event) => {
          setFading(true);
          onPointerLeave?.(event);
        }}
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
            "--neon": color,
            "--fade": `${fadeTime}ms`,
            "--neon-colors": `${hue(0)}, ${hue(hueSpread)}, ${hue(0)}, ${hue(-hueSpread)}, ${hue(0)}`,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-card px-6 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* Each ring is the button's own shape, filled and blurred. The face
            covers the middle, so nothing needs a mask. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-70 transition-opacity duration-(--fade) ease-(--ease) group-focus-visible:opacity-100 group-focus-visible:duration-500 group-enabled:group-hover:opacity-100 group-enabled:group-hover:duration-500 group-data-tapped:opacity-100 group-data-tapped:duration-500 motion-reduce:duration-150"
        >
          <Ring {...rings[0]} glow={glow} speed={speed} />
        </span>
        {/* The blurred ones share one fade, so none shows through another. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-(--fade) ease-(--ease) group-focus-visible:opacity-100 group-focus-visible:duration-500 group-enabled:group-hover:opacity-100 group-enabled:group-hover:duration-500 group-data-tapped:opacity-100 group-data-tapped:duration-500 motion-reduce:duration-150"
        >
          {rings.slice(1).map((ring) => (
            <Ring key={ring.blur} {...ring} glow={glow} speed={speed} />
          ))}
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] border-2 border-transparent bg-inherit bg-clip-padding"
        />
        {children}
      </button>
    </>
  );
}
