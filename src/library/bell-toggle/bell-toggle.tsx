"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes bell-toggle-count {
  from { scale: 0.4; }
  60% { scale: 1.15; }
}`;

/** The bell's swings as shares of the full one, and the clapper's in pixels. */
const swings = [1, -0.82, 0.55, -0.27, 0];
const strikes = [-3, 3, -2, 1, 0];
const swingTimes = [0.15, 0.35, 0.55, 0.75, 1];
const strikeTimes = [0.2, 0.4, 0.6, 0.8, 1];
/** How long a bell that is turned off takes to come to rest, in milliseconds. */
const restTime = 200;

export interface BellToggleProps extends Omit<
  ComponentProps<"button">,
  "onClick" | "children"
> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** How far the bell swings, in degrees. */
  swing?: number;
  /** How long it rings, in milliseconds. */
  duration?: number;
  /** On or off, when the parent keeps the state. */
  pressed?: boolean;
  /** The starting state, when the button keeps its own. */
  defaultPressed?: boolean;
  /** Called with the new state. */
  onPressedChange?: (pressed: boolean) => void;
  /** The label while off. Say what pressing does. */
  offLabel?: string;
  /** The label while on. */
  onLabel?: string;
  /** Unread items, shown on the bell. It rings when the number goes up. */
  count?: number;
  /** What screen readers hear after the label, with # for the number. */
  countLabel?: string;
}

export function BellToggle({
  radius,
  swing = 22,
  duration = 900,
  pressed,
  defaultPressed = false,
  onPressedChange,
  offLabel = "Notify me",
  onLabel = "On",
  count: given,
  countLabel = "# unread",
  className,
  style,
  ref,
  ...props
}: BellToggleProps) {
  const [ownPressed, setOwnPressed] = useState(defaultPressed);
  const [used, setUsed] = useState(false);
  // Changes with every ring, and when turning it off cuts one short.
  const [ring, setRing] = useState({ times: 0, on: false });
  // Not a number, or endless, is the same as no count.
  const count =
    given !== undefined && Number.isFinite(given) ? given : undefined;
  const [lastCount, setLastCount] = useState(count);
  const button = useRef<HTMLButtonElement>(null);
  const width = useRef(0);
  const bell = useRef<SVGSVGElement>(null);
  const clapper = useRef<SVGPathElement>(null);
  const moves = useRef<Animation[]>([]);
  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  const active = pressed ?? ownPressed;
  const ringing = ring.on;
  const badge = !count ? null : count > 9 ? "9+" : String(count);
  const hasBadge = badge !== null;

  if (count !== lastCount) {
    setLastCount(count);
    // The first number to load is not news.
    if (lastCount !== undefined && count !== undefined && count > lastCount) {
      setRing({ times: ring.times + 1, on: true });
    }
  }

  // Both parts start from where they are, so ringing again or turning it off
  // halfway never makes the bell jump.
  const play = useEffectEvent((rings: boolean) => {
    if (!bell.current || !clapper.current) return;
    const { rotate } = getComputedStyle(bell.current);
    const { translate } = getComputedStyle(clapper.current);
    moves.current.forEach((move) => move.cancel());
    moves.current = [];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const easing = "ease-out";
    const from = { offset: 0, easing };
    moves.current = [
      bell.current.animate(
        [
          { ...from, rotate: rotate === "none" ? "0deg" : rotate },
          ...(rings ? swings : [0]).map((share, index) => ({
            rotate: `${share * swing}deg`,
            offset: rings ? swingTimes[index] : 1,
            easing,
          })),
        ],
        rings ? duration : restTime,
      ),
      clapper.current.animate(
        [
          { ...from, translate: translate === "none" ? "0px" : translate },
          ...(rings ? strikes : [0]).map((x, index) => ({
            translate: `${x}px`,
            offset: rings ? strikeTimes[index] : 1,
            easing,
          })),
        ],
        rings ? duration : restTime,
      ),
    ];
  });
  useEffect(() => {
    if (ring.times > 0) play(ring.on);
  }, [ring]);

  // The pill is as wide as its label. This plays the change in between.
  useLayoutEffect(() => {
    const element = button.current;
    if (!element) return;
    const from = width.current;
    const to = element.offsetWidth;
    width.current = to;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from === 0 || from === to || still) return;

    const change = element.animate(
      [{ width: `${from}px` }, { width: `${to}px` }],
      { duration: 450, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" },
    );
    return () => {
      // Interrupted, so the next change starts from the width on screen.
      if (change.playState === "running") {
        width.current = element.offsetWidth;
      }
      change.cancel();
    };
  }, [active, hasBadge]);

  return (
    <>
      <style href="bell-toggle" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type="button"
        style={{ borderRadius: radius, ...style }}
        onClick={() => {
          setUsed(true);
          setRing({ times: ring.times + 1, on: !active });
          setOwnPressed(!active);
          onPressedChange?.(!active);
        }}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          active
            ? "bg-secondary text-secondary-foreground enabled:hover:bg-secondary/70"
            : "bg-primary text-primary-foreground enabled:hover:bg-primary/85",
          className,
        )}
      >
        <span className={cn("relative shrink-0", badge && "mr-3")}>
          {/* The bell is cut away around the number, so the gap shows whatever
              colour is behind it. */}
          <span
            className={cn(
              "block",
              badge &&
                "[mask:radial-gradient(circle_at_19px_3px,transparent_9.5px,#000_10px)]",
            )}
          >
            <svg
              ref={bell}
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 origin-[50%_10%]"
            >
              <path ref={clapper} d="M8.5 16.5h3" strokeWidth="2.5" />
              <path
                d="M10 2.5a5 5 0 0 0-5 5c0 3.5-1.5 5-1.5 6h13c0-1-1.5-2.5-1.5-6a5 5 0 0 0-5-5Z"
                fill={active ? "currentColor" : "none"}
              />
            </svg>
          </span>
          {badge && (
            <span
              key={badge}
              aria-hidden
              className={cn(
                "absolute -top-[5px] left-[11px] grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[11px] leading-none font-bold text-destructive-foreground tabular-nums",
                ringing &&
                  "animate-[bell-toggle-count_0.35s_ease-out] motion-reduce:animate-none",
              )}
            >
              {badge}
            </span>
          )}
        </span>
        <span
          key={String(active)}
          className={cn(
            "transition-[opacity,translate] duration-300 ease-(--ease) motion-reduce:transition-none",
            used && "starting:translate-y-2 starting:opacity-0",
          )}
        >
          {active ? onLabel : offLabel}
        </span>
        {badge && (
          <span className="sr-only">
            , {countLabel.replace("#", String(count))}
          </span>
        )}
      </button>
      <span role="status" className="sr-only">
        {used && (active ? onLabel : "Off")}
      </span>
    </>
  );
}
