"use client";

import {
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const lessMotion = "(prefers-reduced-motion: reduce)";

function onMotionChange(update: () => void) {
  const query = matchMedia(lessMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function useReducedMotion() {
  return useSyncExternalStore(
    onMotionChange,
    () => matchMedia(lessMotion).matches,
    () => false,
  );
}

/* Hides the number from the server until the count can start, so it never
   shows first and then drops to zero. It comes back by itself when the script
   doesn't arrive. */
const styles = `
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-count-up="waiting"] { animation: count-up-wait 4s step-end; }
}
@keyframes count-up-wait { from { opacity: 0; } to { opacity: 1; } }
`;

/** Whether the number from the server is on screen and can already be read. */
function isAlreadyRead(element: Element) {
  const { top, bottom, width } = element.getBoundingClientRect();
  const hidden = element
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === "count-up-wait",
    );
  return width > 0 && bottom > 0 && top < innerHeight && !hidden;
}

/** One format for the whole count, with as many decimals as the final number. */
function getNumberFormat(
  value: number,
  locale: string,
  format?: Intl.NumberFormatOptions,
  decimals?: number,
) {
  const digits =
    decimals ??
    new Intl.NumberFormat(locale, format)
      .formatToParts(value)
      .find(({ type }) => type === "fraction")?.value.length ??
    0;
  return new Intl.NumberFormat(locale, {
    // Leaves the minus off a number that shows as zero.
    signDisplay: "negative",
    ...format,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Puts the minus before a currency sign: -$5, not $-5. */
function addPrefix(prefix: string, number: Intl.NumberFormat, value: number) {
  const [first, ...rest] = number.formatToParts(value);
  if (first.type !== "minusSign" || !/^\p{Sc}$/u.test(prefix)) {
    return prefix + number.format(value);
  }
  return first.value + prefix + rest.map((part) => part.value).join("");
}

export interface CountUpProps extends Omit<ComponentProps<"span">, "children"> {
  /** The number it lands on. A new one is counted to from the number on screen. */
  value: number;
  /** The number it starts from the first time. */
  from?: number;
  /** How long a count takes, in milliseconds. With 0 the number is there at once. */
  duration?: number;
  /** How many decimals to show. Without it, as many as the value has. */
  decimals?: number;
  /** Text right before the number, such as `$`. */
  prefix?: string;
  /** Text right after the number, such as ` km`. */
  suffix?: string;
  /** The language the number is written for. */
  locale?: string;
  /** More ways to write it, such as `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
}

export function CountUp({
  value,
  from = 0,
  duration = 1600,
  decimals,
  prefix = "",
  suffix = "",
  locale = "en",
  format,
  className,
  ref,
  ...props
}: CountUpProps) {
  const root = useRef<HTMLSpanElement>(null);
  const real = useRef<HTMLSpanElement>(null);
  const moving = useRef<HTMLSpanElement>(null);
  /** The number on screen. */
  const shown = useRef(from);
  const seen = useRef(false);
  /** With nothing to count, the number needn't wait for the scripts. */
  const [waits] = useState(from !== value && duration > 0);
  const reducedMotion = useReducedMotion();
  const number = getNumberFormat(value, locale, format, decimals);

  useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

  const write = (next: number) => addPrefix(prefix, number, next) + suffix;
  const writeLatest = useEffectEvent(write);
  const getDuration = useEffectEvent(() => duration);

  useLayoutEffect(() => {
    const box = root.current;
    const final = real.current;
    const cover = moving.current;
    if (!box || !final || !cover) return;

    let frame = 0;

    function land() {
      if (!box || !final || !cover) return;
      cancelAnimationFrame(frame);
      frame = 0;
      seen.current = true;
      shown.current = value;
      final.style.opacity = "";
      cover.textContent = "";
      box.style.minWidth = "";
    }

    const read = box.dataset.countUp === "waiting" && isAlreadyRead(box);
    box.dataset.countUp = "ready";
    if (
      reducedMotion ||
      getDuration() <= 0 ||
      read ||
      !Number.isFinite(value) ||
      !Number.isFinite(shown.current) ||
      (seen.current && shown.current === value)
    ) {
      land();
      return;
    }

    // The final number keeps its place, unseen, while the count runs over it.
    final.style.opacity = "0";
    cover.textContent = writeLatest(shown.current);
    // Counting down starts with the wider number, so hold its width.
    box.style.minWidth = "";
    // A number too long for its place breaks, and then the count does too.
    const breaks = final.getClientRects().length > 1;
    cover.style.whiteSpace = breaks ? "normal" : "";
    cover.style.width = breaks ? "100%" : "";
    if (!breaks && cover.offsetWidth > box.offsetWidth) {
      box.style.minWidth = `${cover.offsetWidth}px`;
    }

    function run() {
      const origin = shown.current;
      const time = getDuration();
      let begin: number | undefined;

      function tick(now: number) {
        if (!cover) return;
        begin ??= now;
        const progress = Math.min((now - begin) / time, 1);
        if (progress === 1) {
          land();
          return;
        }
        // Fast at first, then slower and slower toward the end.
        const eased = 1 - (1 - progress) ** 4;
        shown.current = origin + (value - origin) * eased;
        cover.textContent = writeLatest(shown.current);
        frame = requestAnimationFrame(tick);
      }
      seen.current = true;
      frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        if (!frame && shown.current !== value) run();
      } else if (seen.current) {
        land();
      }
    });
    observer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value, reducedMotion]);

  return (
    <span
      dir="auto"
      {...props}
      ref={root}
      data-count-up={waits ? "waiting" : "ready"}
      className={cn(
        "relative inline-block max-w-full wrap-anywhere tabular-nums",
        className,
      )}
    >
      <style href="count-up" precedence="component">
        {styles}
      </style>
      {/* The final number. It is what gets read, copied and printed. */}
      <span ref={real} className="print:opacity-100!">
        {write(value)}
      </span>
      <span
        ref={moving}
        aria-hidden
        className="pointer-events-none absolute start-0 top-0 w-max min-w-full whitespace-nowrap select-none print:hidden"
      />
    </span>
  );
}
