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

/** The bell's swings as shares of the full one, and the clapper's in pixels. */
const swings = [1, -0.82, 0.55, -0.27, 0];
const strikes = [-3, 3, -2, 1, 0];
const swingTimes = [0.15, 0.35, 0.55, 0.75, 1];
const strikeTimes = [0.2, 0.4, 0.6, 0.8, 1];
/** The push that starts it is quick. After that it hangs, and swings evenly. */
const push = "cubic-bezier(0.23, 1, 0.32, 1)";
const hang = "cubic-bezier(0.37, 0, 0.63, 1)";
/** How long a bell that is turned off takes to come to rest, in milliseconds. */
const restTime = 200;
/** How long the pill takes to its new width, in milliseconds. */
const reshapeTime = 300;

const lessMotion = "(prefers-reduced-motion: reduce)";

/** With its fraction. Pressing scales the button, which doesn't count here. */
const getWidth = (element: Element) =>
  parseFloat(getComputedStyle(element).width);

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
  const number = useRef<HTMLSpanElement>(null);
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

  // Every part starts from where it is, so ringing again or turning it off
  // halfway never makes the bell jump.
  const play = useEffectEvent((rings: boolean) => {
    if (!bell.current || !clapper.current) return;
    const { rotate } = getComputedStyle(bell.current);
    const { translate } = getComputedStyle(clapper.current);
    const scale = number.current && getComputedStyle(number.current).scale;
    moves.current.forEach((move) => move.cancel());
    moves.current = [];
    if (window.matchMedia(lessMotion).matches) return;

    const from = { offset: 0, easing: push };
    moves.current = [
      bell.current.animate(
        [
          { ...from, rotate: rotate === "none" ? "0deg" : rotate },
          ...(rings ? swings : [0]).map((share, index) => ({
            rotate: `${share * swing}deg`,
            offset: rings ? swingTimes[index] : 1,
            easing: hang,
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
            easing: hang,
          })),
        ],
        rings ? duration : restTime,
      ),
    ];
    if (number.current && scale && rings) {
      moves.current.push(
        number.current.animate(
          [
            { scale: scale === "none" ? 1 : scale, easing: push },
            { scale: 1.15, offset: 0.4, easing: hang },
            { scale: 1 },
          ],
          300,
        ),
      );
    }
  });
  useEffect(() => {
    if (ring.times > 0) play(ring.on);
  }, [ring]);

  // The pill is as wide as its label. This plays the change in between.
  useLayoutEffect(() => {
    const element = button.current;
    if (!element) return;
    const from = width.current;
    const to = getWidth(element);
    width.current = to;
    const still = window.matchMedia(lessMotion).matches;
    if (from === 0 || Math.abs(from - to) < 1 || still) return;

    // From the left, so the bell stays in its place while the pill grows.
    const justifyContent = "flex-start";
    const change = element.animate(
      [
        { width: `${from}px`, justifyContent },
        { width: `${to}px`, justifyContent },
      ],
      { duration: reshapeTime, easing: push },
    );
    return () => {
      // Interrupted, so the next change starts from the width on screen.
      if (change.playState === "running") {
        width.current = getWidth(element);
      }
      change.cancel();
    };
  }, [active, hasBadge]);

  return (
    <>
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
          "inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-colors motion-reduce:duration-150",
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
                fill="currentColor"
                className={cn(
                  "transition-[fill-opacity] duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                  !active && "[fill-opacity:0]",
                )}
              />
            </svg>
          </span>
          {badge && (
            <span
              ref={number}
              aria-hidden
              className={cn(
                "absolute -top-[5px] left-[11px] grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[11px] leading-none font-bold text-destructive-foreground tabular-nums transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                ringing && "starting:opacity-0",
              )}
            >
              {badge}
            </span>
          )}
        </span>
        {/* Both are there, so a press halfway turns them round where they are.
            Only the one in use counts for the width. */}
        <span className="relative">
          {[offLabel, onLabel].map((label, index) => {
            const shown = active === (index === 1);
            return (
              <span
                key={index}
                aria-hidden={!shown}
                className={cn(
                  "block transition-[opacity,translate] ease-(--ease) motion-reduce:translate-none",
                  shown
                    ? "duration-250"
                    : "absolute top-0 left-0 opacity-0 duration-120",
                  !shown && (index === 1 ? "translate-y-2" : "-translate-y-2"),
                )}
              >
                {label}
              </span>
            );
          })}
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
