"use client";

import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes bell-toggle-swing {
  0%, 100% { rotate: 0deg; }
  15% { rotate: 22deg; }
  35% { rotate: -18deg; }
  55% { rotate: 12deg; }
  75% { rotate: -6deg; }
}
@keyframes bell-toggle-strike {
  0%, 100% { translate: 0; }
  20% { translate: -3px; }
  40% { translate: 3px; }
  60% { translate: -2px; }
  80% { translate: 1px; }
}
@keyframes bell-toggle-count {
  from { scale: 0.4; }
  60% { scale: 1.15; }
}`;

export interface BellToggleProps extends Omit<
  ComponentProps<"button">,
  "onClick" | "children"
> {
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
  pressed,
  defaultPressed = false,
  onPressedChange,
  offLabel = "Notify me",
  onLabel = "On",
  count: given,
  countLabel = "# unread",
  className,
  ref,
  ...props
}: BellToggleProps) {
  const [ownPressed, setOwnPressed] = useState(defaultPressed);
  const [used, setUsed] = useState(false);
  // Rises with every ring, so each one starts the animation again.
  const [rings, setRings] = useState(0);
  // Not a number, or endless, is the same as no count.
  const count =
    given !== undefined && Number.isFinite(given) ? given : undefined;
  const [lastCount, setLastCount] = useState(count);
  const button = useRef<HTMLButtonElement>(null);
  const width = useRef(0);
  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  const active = pressed ?? ownPressed;
  const ringing = rings > 0;
  const badge = !count ? null : count > 9 ? "9+" : String(count);
  const hasBadge = badge !== null;

  if (count !== lastCount) {
    setLastCount(count);
    // The first number to load is not news.
    if (lastCount !== undefined && count !== undefined && count > lastCount) {
      setRings(rings + 1);
    }
  }

  // The pill is as wide as its label. This plays the change in between.
  useLayoutEffect(() => {
    if (!button.current) return;
    const from = width.current;
    const to = button.current.offsetWidth;
    width.current = to;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from === 0 || from === to || still) return;

    const change = button.current.animate(
      [{ width: `${from}px` }, { width: `${to}px` }],
      { duration: 450, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" },
    );
    return () => change.cancel();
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
        onClick={() => {
          setUsed(true);
          setRings(active ? 0 : rings + 1);
          setOwnPressed(!active);
          onPressedChange?.(!active);
        }}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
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
              key={rings}
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "size-5 origin-[50%_10%]",
                ringing &&
                  "animate-[bell-toggle-swing_0.9s_ease-out] motion-reduce:animate-none",
              )}
            >
              <path
                d="M8.5 16.5h3"
                strokeWidth="2.5"
                className={cn(
                  ringing &&
                    "animate-[bell-toggle-strike_0.9s_ease-out] motion-reduce:animate-none",
                )}
              />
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
