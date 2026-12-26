"use client";

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const glide = [0.22, 1, 0.36, 1] as const;

const never = () => () => {};

/** Whether this render takes over HTML from the server, already on screen. */
function useFromServer() {
  return useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
}

/** How the numbers on the way look: as many decimals as the final one shows. */
function getCountFormat(
  value: number,
  locale: string,
  format?: Intl.NumberFormatOptions,
) {
  const decimals =
    new Intl.NumberFormat(locale, format)
      .formatToParts(value)
      .find(({ type }) => type === "fraction")?.value.length ?? 0;
  return new Intl.NumberFormat(locale, {
    // Leaves the minus off a number that shows as zero.
    signDisplay: "negative",
    ...format,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Counts to the value once seen, and from the old value when it changes. A
 * number the server already put on screen stays as it is, because starting
 * over from zero would look like a glitch.
 */
function CountUp({
  value,
  locale,
  format,
  duration,
}: {
  value: number;
  locale: string;
  format?: Intl.NumberFormatOptions;
  /** In seconds. */
  duration: number;
}) {
  const text = useRef<HTMLSpanElement>(null);
  const current = useRef(0);
  const started = useRef(false);
  const fromServer = useRef(useFromServer());
  const seen = useInView(text, { once: true });
  const reducedMotion = useReducedMotion();
  const final = new Intl.NumberFormat(locale, format).format(value);

  const show = useEffectEvent((next: number) => {
    current.current = next;
    if (!text.current) return;
    text.current.textContent =
      next === value
        ? final
        : getCountFormat(value, locale, format).format(next);
  });

  useLayoutEffect(() => {
    if (reducedMotion || duration <= 0 || !Number.isFinite(value)) {
      started.current = true;
      show(value);
      return;
    }
    if (!started.current && !seen) {
      const box = text.current?.getBoundingClientRect();
      const onScreen = box && box.bottom > 0 && box.top < window.innerHeight;
      started.current = Boolean(fromServer.current && onScreen);
      fromServer.current = false;
      show(started.current ? value : 0);
      return;
    }
    started.current = true;
    const count = animate(current.current, value, {
      duration: current.current === value ? 0 : duration,
      ease: glide,
      onUpdate: (next) => show(next),
    });
    return () => count.stop();
  }, [value, seen, reducedMotion, duration]);

  return (
    <span className="relative inline-block tabular-nums">
      {/* The real number. It holds the width, and is what gets read and copied. */}
      <span className="text-transparent forced-colors:opacity-0 print:text-inherit">
        {final}
      </span>
      <span
        ref={text}
        aria-hidden
        className="pointer-events-none absolute inset-0 select-none print:hidden"
      >
        {final}
      </span>
    </span>
  );
}

function Graph({
  data,
  label,
  duration,
}: {
  data: readonly number[];
  label?: string;
  /** In seconds. */
  duration: number;
}) {
  const reducedMotion = useReducedMotion();
  const known = data.filter(Number.isFinite);
  const low = Math.min(...known);
  const range = Math.max(...known) - low;
  // The line bridges a missing value, and the others keep their places.
  const points = data.flatMap((value, index) =>
    Number.isFinite(value)
      ? {
          x: (index / (data.length - 1)) * 100,
          // A flat line runs through the middle.
          y: range === 0 ? 50 : 100 - ((value - low) / range) * 100,
        }
      : [],
  );
  const last = points.at(-1)!;
  // Watches the box, because the line itself starts fully hidden.
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.5 });

  return (
    <div
      ref={box}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label}
      className="h-16 w-full p-1 @sm:h-20"
    >
      <div className="relative size-full">
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible print:[clip-path:none]! [@media(scripting:none)]:[clip-path:none]!"
          initial={duration > 0 && { clipPath: "inset(-10% 104% -10% -2%)" }}
          animate={seen ? { clipPath: "inset(-10% -2% -10% -2%)" } : undefined}
          transition={
            reducedMotion ? { duration: 0 } : { duration, ease: glide }
          }
        >
          <path
            d={`M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>
        <motion.span
          className="absolute size-2 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
          style={{ left: `${last.x}%`, top: `${last.y}%` }}
          initial={duration > 0 && { opacity: 0 }}
          animate={seen ? { opacity: 1 } : undefined}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: Math.min(0.3, duration), delay: duration * 0.58 }
          }
        />
      </div>
    </div>
  );
}

export interface StatCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** What the number counts. It is the card's heading. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The number. Changing it counts from the old value. Null is one that couldn't be had, which isn't a zero. */
  value: number | null;
  /** Stands there instead of it. */
  missingText?: string;
  /** How the number is written, such as `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  /** The language numbers are written for. */
  locale?: string;
  /** The change since the last period, in percent. Negative is down. */
  change?: number;
  /** What the change is measured against. */
  changeLabel?: string;
  /** Which direction is good news. It decides the arrow's colour. */
  goodWhen?: "up" | "down";
  /** Values for the line, oldest first. It needs at least two, and bridges any that are NaN. */
  data?: readonly number[];
  /** Says what the line shows, for screen readers. Without it they skip the line. */
  dataLabel?: string;
  /** Where the line goes. Auto puts it below, or beside the number when the card is wide. */
  graphPosition?: "auto" | "below" | "beside";
  /** How long the counting and drawing take, in milliseconds. With 0 both are there at once. */
  duration?: number;
}

const positions = {
  auto: "flex-col @sm:flex-row @sm:items-end @sm:gap-8",
  below: "flex-col",
  beside: "flex-row items-end @sm:gap-8",
};

export function StatCard({
  title,
  headingLevel = 3,
  value,
  missingText = "No figure",
  format,
  locale = "en",
  change,
  changeLabel,
  goodWhen = "up",
  data = [],
  dataLabel,
  graphPosition = "auto",
  duration = 1200,
  className,
  ...props
}: StatCardProps) {
  const Heading = `h${headingLevel}` as const;
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  const isMissing = value === null || !Number.isFinite(value);
  const length = isMissing
    ? missingText.length
    : new Intl.NumberFormat(locale, format).format(value).length;
  // As it is shown, so a change that reads 0% gets no arrow.
  const shown =
    isMissing || change === undefined || !Number.isFinite(change)
      ? undefined
      : Math.round(change * 10) / 10;
  const good = shown !== undefined && shown > 0 === (goodWhen === "up");

  return (
    <article
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-full gap-4 p-5 @sm:p-6",
          positions[graphPosition],
        )}
      >
        <div
          className={cn(
            "flex min-w-0 shrink-0 flex-col gap-1",
            graphPosition === "auto" && "@sm:max-w-[60%]",
            graphPosition === "beside" && "max-w-[60%]",
          )}
        >
          <Heading className="text-base font-medium text-pretty wrap-anywhere">
            {title}
          </Heading>
          <p
            className={cn(
              "font-semibold tracking-tight",
              isMissing && "text-muted-foreground",
              isMissing || length > 13
                ? "text-xl"
                : length > 8
                  ? "text-3xl"
                  : "text-4xl @sm:text-5xl",
            )}
          >
            {isMissing ? (
              missingText
            ) : (
              <CountUp
                value={value}
                locale={locale}
                format={format}
                duration={duration / 1000}
              />
            )}
          </p>
          {shown !== undefined && (
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm">
              {shown !== 0 && (
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  className={cn(
                    "size-4",
                    good ? "text-primary" : "text-destructive",
                    shown < 0 && "rotate-180",
                  )}
                >
                  <path
                    d="M8 13V3.5M3.5 8 8 3.5 12.5 8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <span className="font-semibold tabular-nums">
                {percent.format(shown / 100)}
              </span>
              {changeLabel && (
                <span className="text-muted-foreground">{changeLabel}</span>
              )}
            </p>
          )}
        </div>
        {data.filter(Number.isFinite).length > 1 && (
          <div className="min-w-0 grow">
            <Graph data={data} label={dataLabel} duration={duration / 1000} />
          </div>
        )}
      </div>
    </article>
  );
}
