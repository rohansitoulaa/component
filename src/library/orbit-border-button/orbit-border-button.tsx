"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/* --orbit-fill stretches the trail: 0 is its length at rest, 1 a full ring. */
const styles = `
@property --orbit-fill {
  syntax: "<number>";
  inherits: true;
  initial-value: 0;
}
@keyframes orbit-border {
  to { translate: var(--to); }
}`;

/** How strong the trail is, from its tail to its head, as shares of its length. */
const fade = [
  { from: 1, strength: 40 },
  { from: 0.85, strength: 64 },
  { from: 0.7, strength: 78 },
  { from: 0.55, strength: 87 },
  { from: 0.4, strength: 92 },
  { from: 0.25, strength: 95 },
];

/** Only the ring shows, cut out in CSS. It has the button's own corners from the
    first paint, whatever sets them. */
const ring =
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-border [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]";

/** Once around the button. */
const lap = "(200cqw + 200cqh)";
/** Half of the shorter side, where the light turns the corner. */
const turn = "50cqmin";

/** The light runs along four strips, one per side, each cut off at the corners.
    A strip repeats one lap of light and slides by exactly one lap, so the light
    keeps its length and speed on every side. Sliding needs no repainting. */
const sides: {
  clip: string;
  strip: CSSProperties;
  direction: string;
  start: string;
  to: string;
}[] = [
  {
    clip: `polygon(0 0, 100% 0, calc(100% - ${turn}) ${turn}, ${turn} ${turn})`,
    strip: { left: `calc(-1 * ${lap})`, right: 0, top: 0, height: turn },
    direction: "to right",
    start: "0 0",
    to: `calc(${lap}) 0`,
  },
  {
    clip: `polygon(100% 0, 100% 100%, calc(100% - ${turn}) calc(100% - ${turn}), calc(100% - ${turn}) ${turn})`,
    strip: { top: `calc(-1 * ${lap})`, bottom: 0, right: 0, width: turn },
    direction: "to bottom",
    start: "0 -100cqw",
    to: `0 calc(${lap})`,
  },
  {
    clip: `polygon(100% 100%, 0 100%, ${turn} calc(100% - ${turn}), calc(100% - ${turn}) calc(100% - ${turn}))`,
    strip: { right: `calc(-1 * ${lap})`, left: 0, bottom: 0, height: turn },
    direction: "to left",
    start: "-100cqh 0",
    to: `calc(-1 * ${lap}) 0`,
  },
  {
    clip: `polygon(0 100%, 0 0, ${turn} ${turn}, ${turn} calc(100% - ${turn}))`,
    strip: { bottom: `calc(-1 * ${lap})`, top: 0, left: 0, width: turn },
    direction: "to top",
    start: "0 0",
    to: `0 calc(-1 * ${lap})`,
  },
];

/** `light` is the colours of one lap, in the direction of travel. */
function Track({ light, className }: { light: string; className: string }) {
  return (
    <span className="absolute inset-0 [container-type:size]">
      {sides.map((side) => (
        <span
          key={side.direction}
          className="absolute inset-0"
          style={{ clipPath: side.clip }}
        >
          <span
            className={cn("absolute", className)}
            style={
              {
                ...side.strip,
                "--to": side.to,
                backgroundImage: `linear-gradient(${side.direction}, ${light})`,
                backgroundPosition: side.start,
                backgroundSize:
                  side.strip.height === turn
                    ? `calc(${lap}) 100%`
                    : `100% calc(${lap})`,
              } as CSSProperties
            }
          />
        </span>
      ))}
    </span>
  );
}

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
  style,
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

  // Each step starts this far behind the head, which is at the end of the lap.
  const steps = fade.map(({ from, strength }) => {
    const rest = (trail / 100) * from;
    return {
      at: `calc((1 - ${rest} - ${1 - rest} * var(--orbit-fill)) * 100%)`,
      shade: `color-mix(in srgb, var(--orbit) ${strength}%, transparent)`,
    };
  });
  const light = [
    `transparent ${steps[0].at}`,
    ...steps.map(
      ({ at, shade }, index) =>
        `${shade} ${at} ${steps[index + 1]?.at ?? "100%"}`,
    ),
  ].join(", ");
  const travel =
    "animate-[orbit-border_var(--lap)_linear_infinite] group-disabled:[animation-play-state:paused] group-data-away:[animation-play-state:paused] motion-reduce:animate-none pointer-coarse:animate-none";

  return (
    <>
      <style href="orbit-border-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type={type}
        style={
          {
            "--orbit": color,
            "--lap": `${speed}s`,
            "--trail": light,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-card px-6 text-base font-semibold whitespace-nowrap text-card-foreground [transition:scale_var(--duration)_var(--ease),--orbit-fill_calc(var(--duration)*3)_var(--ease)] select-none enabled:hover:[--orbit-fill:1] motion-reduce:[--orbit-fill:1] pointer-coarse:[--orbit-fill:1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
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
              <Track light="var(--trail)" className={travel} />
            </span>
          </span>
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <span aria-hidden className={ring} style={{ padding: thickness }}>
          <Track light="var(--trail)" className={travel} />
        </span>
        {children}
      </button>
    </>
  );
}
