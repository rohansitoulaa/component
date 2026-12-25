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

/* Every length here is a share of the way around the border, so the trail
   covers the long and short sides at the same speed. Registering its length
   lets it stretch into a full ring. */
const styles = `
@property --orbit-length {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}
@keyframes orbit-border {
  from { stroke-dashoffset: calc(var(--orbit-length) * 1px); }
  to { stroke-dashoffset: calc((var(--orbit-length) - 1) * 1px); }
}`;

/** Trails of falling length share one head, which makes the tail fade out. */
const fade = [1, 0.85, 0.7, 0.55, 0.4, 0.25];

export interface OrbitBorderButtonProps extends ComponentProps<"button"> {
  /** Any CSS colour. */
  color?: string;
  /** Seconds per lap. */
  speed?: number;
  /** Length of the trail at rest, as a percentage of the border. */
  trail?: number;
  /** Border width in pixels. */
  thickness?: number;
  /** Blur of the light around the border, in pixels. 0 turns it off. */
  glow?: number;
}

export function OrbitBorderButton({
  color = "var(--primary)",
  speed = 4,
  trail = 30,
  thickness = 2,
  glow = 8,
  type = "button",
  className,
  children,
  ref,
  ...props
}: OrbitBorderButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [radius, setRadius] = useState(0);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement);

  // The drawn border follows the button's own corners, whatever sets them.
  useEffect(() => {
    if (!button.current) return;
    const element = button.current;
    const observer = new ResizeObserver(() =>
      setRadius(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [className]);

  const outline = {
    x: thickness / 2,
    y: thickness / 2,
    width: `calc(100% - ${thickness}px)`,
    height: `calc(100% - ${thickness}px)`,
    rx: Math.max(radius - thickness / 2, 0),
  } as CSSProperties;

  const orbit = fade.map((share) => (
    <rect
      key={share}
      pathLength={1}
      stroke={color}
      strokeWidth={thickness}
      strokeOpacity={0.4}
      className="animate-[orbit-border_linear_infinite] [stroke-dasharray:calc(var(--orbit-length)*1px)_calc((1-var(--orbit-length))*1px)] transition-[--orbit-length] duration-[calc(var(--duration)*3)] ease-(--ease) [--orbit-length:var(--orbit-rest)] group-enabled:group-hover:[--orbit-length:1] motion-reduce:animate-none motion-reduce:transition-none motion-reduce:[--orbit-length:1] pointer-coarse:animate-none pointer-coarse:[--orbit-length:1]"
      style={
        {
          ...outline,
          animationDuration: `${speed}s`,
          "--orbit-rest": (trail / 100) * share,
        } as CSSProperties
      }
    />
  ));

  return (
    <>
      <style href="orbit-border-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type={type}
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-card px-6 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {glow > 0 && (
          <svg
            aria-hidden
            fill="none"
            className="absolute inset-0 -z-10 size-full overflow-visible"
            style={{ filter: `blur(${glow}px)` }}
          >
            {/* Thicker than the border, because the blur thins it out. */}
            <g style={{ strokeWidth: thickness + glow / 2 }}>{orbit}</g>
          </svg>
        )}
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <svg
          aria-hidden
          fill="none"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <rect
            strokeWidth={thickness}
            className="stroke-border"
            style={outline}
          />
          {orbit}
        </svg>
        {children}
      </button>
    </>
  );
}
