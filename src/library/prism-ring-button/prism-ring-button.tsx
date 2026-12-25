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

/* --prism-fill closes the ring: 0 is the arc at rest, 1 the whole rainbow. */
const styles = `
@property --prism-fill {
  syntax: "<number>";
  inherits: true;
  initial-value: 0;
}
@keyframes prism-ring-travel {
  to { translate: var(--to); }
}`;

/** Seconds a piece takes to appear, and how long the next one waits. */
const appear = 0.3;
const wait = 0.014;

/** Only the ring shows, cut out in CSS. It has the button's own corners from the
    first paint, whatever sets them. */
const ringShape =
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
  const fillTime = appear + (pieces - lit) * wait;
  const rainbow = Array.from({ length: pieces }, (_, index) => {
    // The arc fades toward its tail.
    const rest = index < lit ? Math.min((index + 1) / (lit * 0.6), 1) : 0;
    // The gap fills from the head of the arc around to its tail.
    const delay = Math.max(index - lit, 0) * wait;
    const alpha = `clamp(${rest}, (var(--prism-fill) * ${fillTime} - ${delay}) / ${appear}, 1)`;
    const shade = `oklch(from var(--prism) clamp(0.62, l, 0.78) max(c, 0.17) calc(h + ${(index * 360) / pieces}) / ${alpha})`;
    return `${shade} ${(index / pieces) * 100}% ${((index + 1) / pieces) * 100}%`;
  }).join(", ");
  const travel =
    "animate-[prism-ring-travel_var(--lap)_linear_infinite] group-disabled:[animation-play-state:paused] group-data-away:[animation-play-state:paused] motion-reduce:animate-none pointer-coarse:animate-none";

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
            "--rainbow": rainbow,
            "--fill-time": `${fillTime}s`,
            borderRadius: radius,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-card px-7 text-base font-semibold whitespace-nowrap text-card-foreground [transition:scale_var(--duration)_var(--ease),--prism-fill_var(--fill-time)_linear] select-none focus-visible:[--prism-fill:1] enabled:hover:[--prism-fill:1] data-tapped:[--prism-fill:1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* The light around the ring: the same rainbow, blurred. The face covers
            its middle. */}
        {glow > 0 && (
          <span
            aria-hidden
            className="pointer-events-none invisible absolute inset-0 -z-10 opacity-0 transition-[opacity,visibility] duration-500 ease-(--ease) group-focus-visible:visible group-focus-visible:opacity-80 group-enabled:group-hover:visible group-enabled:group-hover:opacity-80 group-data-tapped:visible group-data-tapped:opacity-80 motion-reduce:duration-150 rounded-[inherit]"
            style={{ filter: `blur(${glow}px)` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <Track light="var(--rainbow)" className={travel} />
            </span>
          </span>
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-inherit"
        />
        <span aria-hidden className={ringShape} style={{ padding: thickness }}>
          <Track light="var(--rainbow)" className={travel} />
        </span>
        {children}
      </button>
    </>
  );
}
