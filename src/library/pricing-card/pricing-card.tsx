"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Character = { key: string; text: string };

/**
 * Splits a price into characters. Digits are keyed by their place, counted
 * from the decimal point, so the tens stay the tens when the length changes.
 */
function toCharacters(parts: Intl.NumberFormatPart[]): Character[] {
  let place = parts
    .filter(({ type }) => type === "integer")
    .reduce((total, { value }) => total + value.length, 0);
  return parts.flatMap(({ type, value }, index) => {
    if (type === "integer" || type === "fraction") {
      return [...value].map((text) => {
        place -= 1;
        return { key: `digit${place}`, text };
      });
    }
    const key = type === "group" ? `group${place}` : `${type}${index}`;
    return [{ key, text: value }];
  });
}

/** Each digit is a strip of 0 to 9 that rolls to its number. */
function RollingPrice({ parts }: { parts: Intl.NumberFormatPart[] }) {
  const reducedMotion = useReducedMotion();
  const instant = { duration: 0 };

  return (
    <span
      // With reduced motion a new price fades in, and no digit rolls.
      key={reducedMotion ? parts.map(({ value }) => value).join("") : undefined}
      aria-hidden
      className="inline-flex whitespace-pre select-none tabular-nums motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0"
    >
      <AnimatePresence initial={false}>
        {toCharacters(parts).map(({ key, text }) => (
          <motion.span
            key={key}
            className="inline-block h-[1lh] overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={
              reducedMotion
                ? instant
                : { type: "spring", bounce: 0, duration: 0.45 }
            }
          >
            {/\d/.test(text) ? (
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `${Number(text) * -10}%` }}
                transition={
                  reducedMotion
                    ? instant
                    : { type: "spring", bounce: 0.12, duration: 0.45 }
                }
              >
                {digits.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </motion.span>
            ) : (
              text
            )}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

export interface PricingCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** The plan's name. */
  title: ReactNode;
  /** Who the plan is for, in a line. */
  description?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The price per period for each way of paying. */
  price: { monthly: number; yearly: number };
  /** Which price shows. Changing it rolls the digits. */
  billing?: "monthly" | "yearly";
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language the price is written for. */
  locale?: string;
  /** Follows the price. */
  period?: string;
  /** A line under the price for each way of paying, such as the yearly total. */
  billingNote?: { monthly: string; yearly: string };
  /** What the plan includes. */
  features?: readonly ReactNode[];
  /** Inverts the card, for the one plan you recommend. */
  highlighted?: boolean;
  /** The label of the button. */
  actionLabel?: string;
  /** Where the button leads. With it, the button is a link. */
  href?: string;
  /** Called when the button is pressed. */
  onAction?: () => void;
}

export function PricingCard({
  title,
  description,
  headingLevel = 3,
  price,
  billing = "monthly",
  currency = "USD",
  locale = "en",
  period = "per month",
  billingNote,
  features = [],
  highlighted = false,
  actionLabel = "Choose plan",
  href,
  onAction,
  className,
  ...props
}: PricingCardProps) {
  const Heading = `h${headingLevel}` as const;
  const format = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  // Both prices share one size, so switching never resizes the text.
  const longest = Math.max(
    format.format(price.monthly).length,
    format.format(price.yearly).length,
  );
  const quiet = highlighted ? "text-background/75" : "text-muted-foreground";
  const action = cn(
    "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-center text-base font-semibold whitespace-nowrap transition-[background-color,scale] duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color] motion-reduce:duration-150",
    highlighted
      ? "bg-background text-foreground hover:bg-background/85 focus-visible:outline-background"
      : "bg-secondary text-secondary-foreground hover:bg-secondary/70 focus-visible:outline-ring",
  );

  return (
    <article
      {...props}
      className={cn(
        "@container flex w-full min-w-0 flex-col rounded-2xl border shadow-base",
        highlighted
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-card text-card-foreground",
        className,
      )}
    >
      <div className="flex grow flex-col gap-6 p-5 @xs:p-6">
        <div className="flex flex-col gap-1">
          <Heading className="text-xl font-semibold text-balance wrap-anywhere">
            {title}
          </Heading>
          {description && (
            <p className={cn("text-sm text-pretty wrap-anywhere", quiet)}>
              {description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span
              className={cn(
                "relative font-semibold tracking-tight",
                longest > 12
                  ? "text-2xl"
                  : longest > 7
                    ? "text-3xl @xs:text-4xl"
                    : "text-5xl",
              )}
            >
              {/* The real price, for reading and copying. */}
              <span className="absolute inset-0 z-10 whitespace-nowrap text-transparent forced-colors:opacity-0">
                {format.format(price[billing])}
              </span>
              <RollingPrice parts={format.formatToParts(price[billing])} />
            </span>
            <span className={cn("text-sm", quiet)}>{period}</span>
          </p>
          {billingNote && (
            <p className={cn("text-sm", quiet)}>{billingNote[billing]}</p>
          )}
        </div>

        {features.length > 0 && (
          <ul className="flex flex-col gap-3 text-sm">
            {features.map((feature, index) => (
              <li key={index} className="flex gap-3">
                <svg
                  aria-hidden
                  viewBox="0 0 16 20"
                  fill="none"
                  className="h-5 w-4 shrink-0"
                >
                  <path
                    d="m2.5 10.5 3.5 3.5 7.5-8"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="min-w-0 text-pretty wrap-anywhere">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto">
          {href ? (
            <a href={href} onClick={onAction} className={action}>
              {actionLabel}
            </a>
          ) : (
            <button type="button" onClick={onAction} className={action}>
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
