"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

/** Money is in the currency's smallest unit: 14800 is €148. `amount` is what `count` of them cost together. */
export type StayCostLine = { count: number; each: number; amount: number } & (
  { what: "night" | "week" } | { what: "fee"; name: string }
);

export interface StayCostProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The nights and the people it is for. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4;
  /** Under the title, such as that these nights are only an example. */
  description?: ReactNode;
  /** Every line, worked out already. */
  lines?: readonly StayCostLine[];
  /** Their sum. It is shown as given and never added up here. */
  total?: number;
  totalLabel?: ReactNode;
  /** Under the sum and not in it, such as a deposit that is given back. */
  after?: ReactNode;
  /** Why these nights can't be had. It takes the place of the lines and the sum. */
  problem?: ReactNode;
  /** Nights that can be had. Only with a `problem`. */
  suggestion?: { label: ReactNode; href: string };
  /** What to do next. Leave it out with a `problem`. */
  action?: { label: ReactNode; href: string };
  /** What happens after that. */
  note?: ReactNode;
  /** The words for a line. `each` is written out. */
  getLineText?: (line: StayCostLine, each: string) => ReactNode;
  /** A code such as EUR or GBP. */
  currency?: string;
  /** How prices are written, such as en-GB. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

function getEnglish(line: StayCostLine, each: string) {
  const { what, count } = line;
  if (what === "fee") {
    return count === 1 ? line.name : `${line.name}, ${count} × ${each}`;
  }
  return `${count} ${count === 1 ? what : `${what}s`} at ${each}`;
}

export function StayCost({
  title,
  headingLevel = 2,
  description,
  lines = [],
  total,
  totalLabel = "All of it",
  after,
  problem,
  suggestion,
  action,
  note,
  getLineText = getEnglish,
  currency = "EUR",
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: StayCostProps) {
  const Heading = `h${headingLevel}` as const;
  const money = getMoney(currency, locale);

  if (process.env.NODE_ENV !== "production" && total !== undefined) {
    const sum = lines.reduce((all, { amount }) => all + amount, 0);
    if (lines.length > 0 && sum !== total) {
      console.warn(
        `StayCost: the lines are ${money.format(sum)} together and the total says ${money.format(total)}.`,
      );
    }
  }

  return (
    <section
      {...props}
      className={cn(
        "w-full min-w-0 rounded-xl border border-border bg-card p-4 text-base text-card-foreground md:p-6",
        className,
      )}
    >
      <Heading className="text-xl leading-snug font-semibold text-balance wrap-anywhere">
        {title}
      </Heading>
      {description && (
        <p className="mt-1 text-pretty wrap-anywhere text-muted-foreground">
          {description}
        </p>
      )}
      {problem ? (
        <div className="mt-4">
          <p className="text-pretty wrap-anywhere">{problem}</p>
          {suggestion && (
            <Link
              href={suggestion.href}
              className={getButtonClass({
                variant: "outline",
                size: "lg",
                className: "mt-4 w-full",
              })}
            >
              {suggestion.label}
            </Link>
          )}
        </div>
      ) : (
        (lines.length > 0 || total !== undefined) && (
          <dl className="mt-4 tabular-nums">
            {lines.map((line, index) => (
              <div
                key={index}
                className="flex items-baseline justify-between gap-4 py-2"
              >
                <dt className="min-w-0 text-pretty wrap-anywhere">
                  {getLineText(line, money.format(line.each))}
                </dt>
                <dd className="shrink-0">{money.format(line.amount)}</dd>
              </div>
            ))}
            {total !== undefined && (
              <div
                className={cn(
                  "flex flex-wrap items-baseline justify-between gap-x-4 font-semibold",
                  lines.length > 0 && "mt-2 border-t border-border pt-4",
                )}
              >
                <dt className="min-w-0 wrap-anywhere">{totalLabel}</dt>
                <dd className="ms-auto text-3xl tracking-[-0.02em]">
                  {money.format(total)}
                </dd>
              </div>
            )}
          </dl>
        )
      )}
      {after && !problem && (
        <div className="mt-2 text-pretty wrap-anywhere text-muted-foreground">
          {after}
        </div>
      )}
      {action && (
        <Link
          href={action.href}
          className={getButtonClass({ size: "lg", className: "mt-6 w-full" })}
        >
          {action.label}
        </Link>
      )}
      {note && (
        <p className="mt-4 text-pretty wrap-anywhere text-muted-foreground">
          {note}
        </p>
      )}
    </section>
  );
}

/** Prices are whole numbers of the smallest unit. This writes them out. */
function getMoney(currency: string, locale: string) {
  const number = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const unit = 10 ** (number.resolvedOptions().maximumFractionDigits ?? 2);
  return { format: (price: number) => number.format(price / unit) };
}
