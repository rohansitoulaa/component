"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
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

/** The path the light follows. Its stroke is far wider than the ring, which is
    cut out around it in CSS. That way the ring has the button's own corners
    from the first paint, whatever sets them. */
const path = {
  width: "100%",
  height: "100%",
  rx: 12,
  strokeWidth: 28,
};
const ring =
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-border [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]";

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

  const orbit = fade.map((share) => (
    <rect
      key={share}
      pathLength={1}
      stroke={color}
      {...path}
      strokeOpacity={0.4}
      className="animate-[orbit-border_linear_infinite] group-disabled:[animation-play-state:paused] group-data-away:[animation-play-state:paused] [stroke-dasharray:calc(var(--orbit-length)*1px)_calc((1-var(--orbit-length))*1px)] transition-[--orbit-length] duration-[calc(var(--duration)*3)] ease-(--ease) [--orbit-length:var(--orbit-rest)] group-enabled:group-hover:[--orbit-length:1] motion-reduce:animate-none motion-reduce:transition-none motion-reduce:[--orbit-length:1] pointer-coarse:animate-none pointer-coarse:[--orbit-length:1]"
      style={
        {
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
        {/* The light around the ring: the same trail, blurred. The face covers
            its middle. */}
        {glow > 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
            style={{ filter: `blur(${glow}px)` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <svg fill="none" className="absolute inset-0 size-full">
                {orbit}
              </svg>
            </span>
          </span>
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <span aria-hidden className={ring} style={{ padding: thickness }}>
          <svg fill="none" className="absolute inset-0 size-full">
            {orbit}
          </svg>
        </span>
        {children}
      </button>
    </>
  );
}
