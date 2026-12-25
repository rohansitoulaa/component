"use client";

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const glide = [0.22, 1, 0.36, 1] as const;

/** Counts to the value once seen, and from the old value when it changes. */
function CountUp({
  value,
  write,
}: {
  value: number;
  write: (value: number) => string;
}) {
  const text = useRef<HTMLSpanElement>(null);
  const current = useRef(0);
  const seen = useInView(text, { once: true });
  const reducedMotion = useReducedMotion();
  const decimals = String(value).split(".")[1]?.length ?? 0;

  const show = useEffectEvent((next: number) => {
    current.current = next;
    if (text.current) {
      text.current.textContent = write(Number(next.toFixed(decimals)));
    }
  });

  useLayoutEffect(() => {
    if (!seen) return;
    if (reducedMotion) {
      show(value);
      return;
    }
    show(current.current);
    const count = animate(current.current, value, {
      duration: 1.2,
      ease: glide,
      onUpdate: (next) => show(next),
    });
    return () => count.stop();
  }, [value, seen, reducedMotion]);

  return (
    <span className="relative inline-block tabular-nums">
      {/* The final number holds the width, so nothing shifts while counting. */}
      <span className="opacity-0">{write(value)}</span>
      <span ref={text} aria-hidden className="absolute inset-0">
        {write(value)}
      </span>
    </span>
  );
}

function Graph({ data, label }: { data: readonly number[]; label?: string }) {
  const reducedMotion = useReducedMotion();
  const low = Math.min(...data);
  const range = Math.max(...data) - low;
  const points = data.map((value, index) => ({
    x: (index / (data.length - 1)) * 100,
    // A flat line runs through the middle.
    y: range === 0 ? 50 : 100 - ((value - low) / range) * 100,
  }));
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
          className="absolute inset-0 size-full overflow-visible"
          initial={{ clipPath: "inset(-10% 104% -10% -2%)" }}
          animate={seen ? { clipPath: "inset(-10% -2% -10% -2%)" } : undefined}
          transition={
            reducedMotion ? { duration: 0 } : { duration: 1.2, ease: glide }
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
          className="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card"
          style={{ top: `${points.at(-1)!.y}%` }}
          initial={{ opacity: 0 }}
          animate={seen ? { opacity: 1 } : undefined}
          transition={
            reducedMotion ? { duration: 0 } : { duration: 0.3, delay: 0.7 }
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
  /** The number. Changing it counts from the old value. */
  value: number;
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
  /** Values for the line, oldest first. It needs at least two. */
  data?: readonly number[];
  /** Says what the line shows, for screen readers. Without it they skip the line. */
  dataLabel?: string;
}

export function StatCard({
  title,
  headingLevel = 3,
  value,
  format,
  locale = "en",
  change,
  changeLabel,
  goodWhen = "up",
  data = [],
  dataLabel,
  className,
  ...props
}: StatCardProps) {
  const Heading = `h${headingLevel}` as const;
  const number = new Intl.NumberFormat(locale, format);
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  const length = number.format(value).length;
  const good = change !== undefined && change > 0 === (goodWhen === "up");

  return (
    <article
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div className="flex h-full flex-col gap-4 p-5 @sm:flex-row @sm:items-end @sm:gap-8 @sm:p-6">
        <div className="flex min-w-0 shrink-0 flex-col gap-1 @sm:max-w-[60%]">
          <Heading className="text-base font-medium text-pretty wrap-anywhere">
            {title}
          </Heading>
          <p
            className={cn(
              "font-semibold tracking-tight",
              length > 13
                ? "text-xl"
                : length > 8
                  ? "text-3xl"
                  : "text-4xl @sm:text-5xl",
            )}
          >
            <CountUp value={value} write={number.format} />
          </p>
          {change !== undefined && (
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm">
              {change !== 0 && (
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  className={cn(
                    "size-4",
                    good ? "text-primary" : "text-destructive",
                    change < 0 && "rotate-180",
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
                {percent.format(change / 100)}
              </span>
              {changeLabel && (
                <span className="text-muted-foreground">{changeLabel}</span>
              )}
            </p>
          )}
        </div>
        {data.length > 1 && (
          <div className="min-w-0 grow">
            <Graph data={data} label={dataLabel} />
          </div>
        )}
      </div>
    </article>
  );
}
