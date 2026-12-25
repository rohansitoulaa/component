"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

export interface ArrowRevealButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** How long the badge takes to fill the button, in milliseconds. */
  duration?: number;
  /** How far the arrow is turned up at rest, in degrees. It straightens on hover. */
  angle?: number;
  /** Replaces the arrow. Draw it pointing right. */
  icon?: React.ReactNode;
}

export function ArrowRevealButton({
  radius,
  duration,
  angle = 45,
  icon,
  type = "button",
  className,
  children,
  onPointerDown,
  onPointerCancel,
  style,
  ...props
}: ArrowRevealButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);
  const motion =
    "duration-[var(--fill-time,calc(var(--duration)*2))] ease-(--ease) motion-reduce:transition-none";

  // Touch has no hover, so a tap plays the effect for a moment.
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
          "--fill-time": duration === undefined ? undefined : `${duration}ms`,
          "--arrow-rest": `${-angle}deg`,
          borderRadius: radius,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "group relative inline-flex h-12 cursor-pointer items-center overflow-hidden rounded-full bg-secondary pr-14 pl-6 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <span
        className={cn(
          "transition-opacity group-enabled:group-hover:opacity-0 group-data-tapped:opacity-0",
          motion,
          "motion-reduce:transition-opacity motion-reduce:duration-150",
        )}
      >
        {children}
      </span>
      {/* With reduced motion the fill fades in and the badge stays as it is. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-primary opacity-0 transition-opacity duration-150 group-enabled:group-hover:opacity-100 group-data-tapped:opacity-100 motion-safe:hidden"
      />
      {/* The badge is a full size layer cut down to a circle, so it grows
          without stretching. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 bg-primary [clip-path:circle(1.125rem_at_calc(100%-1.5rem)_50%)] transition-[clip-path] motion-safe:group-enabled:group-hover:[clip-path:circle(150%_at_calc(100%-1.5rem)_50%)] motion-safe:group-data-tapped:[clip-path:circle(150%_at_calc(100%-1.5rem)_50%)]",
          motion,
        )}
      />
      {/* As wide as the button, so half its own width is the centre. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 flex items-center justify-end pr-3.5 text-primary-foreground transition-[translate] motion-safe:group-enabled:group-hover:-translate-x-[calc(50%-1.5rem)] motion-safe:group-data-tapped:-translate-x-[calc(50%-1.5rem)]",
          motion,
        )}
      >
        {/* On keyboard focus only the arrow turns, so the label stays. */}
        <span
          className={cn(
            "rotate-(--arrow-rest) transition-[rotate] group-focus-visible:rotate-0 motion-safe:group-enabled:group-hover:rotate-0 motion-safe:group-data-tapped:rotate-0 [&_svg]:size-5",
            motion,
          )}
        >
          {icon ?? (
            <svg viewBox="0 0 20 20">
              <path
                d="M4 10h12m-5-5 5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </span>
    </button>
  );
}
