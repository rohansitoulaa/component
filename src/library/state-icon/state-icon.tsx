"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/**
 * Where an icon is between its states: 0 is the first, 1 the second, and so
 * on. It passes them a little when it bounces.
 */
type At = MotionValue<number>;

/** From one number to another while the icon goes from `start` to `end`. */
function move(at: number, from: number, to: number, start = 0, end = 1) {
  return from + ((to - from) * (at - start)) / (end - start);
}

const limit = (share: number) => Math.min(1, Math.max(0, share));

/** The front side stays a line. The point is pushed flat into the other. */
function PlayPause({ at }: { at: At }) {
  const strokeWidth = useTransform(at, (at) => move(limit(at), 1.75, 3));
  const front = useTransform(at, (at) => {
    const x = move(at, 7.5, 8.5);
    return `M${x} ${move(at, 5, 6)}V${move(at, 19, 18)}`;
  });
  const point = useTransform(at, (at) => {
    const x = move(at, 7.5, 15.5);
    return `M${x} ${move(at, 5, 6)}L${move(at, 19, 15.5)} 12L${x} ${move(at, 19, 18)}`;
  });
  return (
    <>
      <motion.path d={front} strokeWidth={strokeWidth} />
      <motion.path d={point} strokeWidth={strokeWidth} />
    </>
  );
}

/** The outer lines close in on the middle one, and turn while they get there. */
function MenuClose({ at }: { at: At }) {
  const getLine = (at: number, side: 1 | -1) => {
    const y = 12 + side * 5.5 * (at < 0.5 ? move(at, 1, 0, 0, 0.5) : 0);
    const turn = at > 0.4 ? move(at, 0, Math.PI / 4, 0.4) : 0;
    const x = Math.cos(turn) * 8;
    const rise = Math.sin(turn) * 8 * side;
    return `M${12 - x} ${y + rise}L${12 + x} ${y - rise}`;
  };
  const top = useTransform(at, (at) => getLine(at, -1));
  const bottom = useTransform(at, (at) => getLine(at, 1));
  const middle = useTransform(at, (at) => {
    const half = 8 * (1 - limit(at / 0.45));
    return `M${12 - half} 12H${12 + half}`;
  });
  return (
    <>
      <motion.path d={top} />
      <motion.path d={middle} />
      <motion.path d={bottom} />
    </>
  );
}

const heart =
  "M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.8c0 6.2-8.5 11.1-8.5 11.1Z";

/** It fills from the tip up. It draws in on the way and swells at the end. */
function Heart({ at }: { at: At }) {
  const id = useId();
  const radius = useTransform(at, (at) => 19 * limit(at));
  // Gone once it is covered, so it leaves no dark edge around the colour.
  const outline = useTransform(at, (at) => 1 - limit(move(at, 0, 1, 0.95)));
  const scale = useTransform(at, (at) => 1 - 0.12 * Math.sin(Math.PI * at));
  return (
    <motion.g style={{ scale }}>
      <clipPath id={id}>
        <motion.circle cx="12" cy="21.5" r={radius} />
      </clipPath>
      <motion.path d={heart} strokeOpacity={outline} />
      <path
        d={heart}
        clipPath={`url(#${id})`}
        className="fill-(--icon-accent) stroke-(--icon-accent)"
      />
    </motion.g>
  );
}

/**
 * Each drawing with the names of its states, in order. A new icon is a function
 * that draws it anywhere between them, and a line here.
 */
const drawings = [
  { Drawing: PlayPause, states: ["play", "pause"] },
  { Drawing: MenuClose, states: ["menu", "close"] },
  { Drawing: Heart, states: ["heart", "heart-filled"] },
];

/** How long a change takes at normal speed, in seconds. */
const time = 0.28;
/** With less motion, the time of the fade. */
const fadeTime = 0.16;

export interface StateIconProps extends Omit<
  ComponentProps<"span">,
  "children"
> {
  /** What the icon shows now. Change it, and the icon turns into the other one of its pair. */
  name: "play" | "pause" | "menu" | "close" | "heart" | "heart-filled";
  /** Width and height, in pixels or any CSS length. Without it, the icon is a little larger than the text. */
  size?: number | string;
  /** How fast it changes. 2 is twice as fast. */
  speed?: number;
  /** How far it swings past the end before it settles, from 0 to 0.3. */
  bounce?: number;
  /** Any CSS colour, for the filled heart. */
  accent?: string;
  /** Says what the icon means. Without it, screen readers skip the icon. */
  label?: string;
}

export function StateIcon({
  name,
  size,
  speed = 1,
  bounce = 0.2,
  accent = "var(--destructive)",
  label,
  className,
  style,
  ...props
}: StateIconProps) {
  const drawing = drawings.find(({ states }) => states.includes(name));
  if (!drawing) throw new Error(`StateIcon has no icon named ${name}`);
  const { Drawing, states } = drawing;

  return (
    <span
      {...props}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={
        {
          "--icon-accent": accent,
          "--icon-size": typeof size === "number" ? `${size}px` : size,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "inline-block shrink-0 align-middle",
        // Without a size of its own, the button it sits in may set one.
        size === undefined
          ? "[:where(&_svg)]:size-[1.25em]"
          : "[&_svg]:size-(--icon-size)!",
        className,
      )}
    >
      <Moving
        // An icon of another pair is a new one. It doesn't turn into this one.
        key={states[0]}
        Drawing={Drawing}
        state={states.indexOf(name)}
        speed={speed}
        bounce={bounce}
      />
    </span>
  );
}

function Moving({
  Drawing,
  state,
  speed,
  bounce,
}: {
  Drawing: (props: { at: At }) => React.ReactNode;
  state: number;
  speed: number;
  bounce: number;
}) {
  const progress = useMotionValue(state);
  const still = useRef(false);
  // With less motion it shows the nearest state, and fades out in between.
  const at = useTransform(progress, (value) =>
    still.current ? Math.round(value) : value,
  );
  const opacity = useTransform(progress, (value) =>
    still.current ? 1 - 2 * Math.abs(value - Math.round(value)) : 1,
  );

  // From where it is and as fast as it goes, so turning back never jumps.
  const go = useEffectEvent((to: number) => {
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    animate(
      progress,
      to,
      still.current
        ? { duration: fadeTime, ease: "linear" }
        : {
            type: "spring",
            visualDuration: time / speed,
            bounce: Math.min(0.3, Math.max(0, bounce)),
          },
    );
  });
  useEffect(() => {
    if (progress.get() !== state || progress.isAnimating()) go(state);
  }, [progress, state]);
  useEffect(() => () => progress.stop(), [progress]);

  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="overflow-visible"
      style={{ opacity }}
    >
      <Drawing at={at} />
    </motion.svg>
  );
}
