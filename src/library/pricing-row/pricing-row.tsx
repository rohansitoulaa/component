"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";
import { CountUp } from "@/library/count-up/count-up";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";

export type PricingRowBilling = "monthly" | "yearly";

export type PricingRowPlan = {
  name: string;
  /** The smallest number it is for. */
  from: number;
  /** The largest number it is for. */
  to: number;
  /** For a month. */
  price: number;
  /** Whether that is for all of them together or for each one. */
  per?: "all" | "each";
  /** What you get, in a sentence or two. */
  detail?: ReactNode;
};

export type PricingRowQuote = {
  plan: PricingRowPlan;
  count: number;
  /** What a month costs. */
  monthly: number;
  /** What is paid each time: every month, or once a year. */
  total: number;
  /** How many months a year costs. */
  yearlyMonths: number;
  billing: PricingRowBilling;
  /** Writes an amount in the section's currency. */
  format: (amount: number) => string;
};

export interface PricingRowProps extends Omit<
  ComponentProps<"section">,
  "title" | "children" | "defaultValue"
> {
  /** The section's heading, for screen readers. The sentence is what people see. */
  title?: string;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** What stands before and after the number. */
  sentence?: (count: number) => readonly [ReactNode, ReactNode];
  /** The name of the number for screen readers. */
  countLabel?: string;
  /** From small to large, without gaps. */
  plans: readonly PricingRowPlan[];
  /** The number, when the parent keeps it. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Monthly or yearly, when the parent keeps it. */
  billing?: PricingRowBilling;
  defaultBilling?: PricingRowBilling;
  onBillingChange?: (billing: PricingRowBilling) => void;
  /** How many months a year costs. */
  yearlyMonths?: number;
  /** Such as `USD`. */
  currency?: string;
  /** The language the prices are written in. */
  locale?: string;
  billingLabel?: string;
  monthlyLabel?: string;
  yearlyLabel?: string;
  /** Behind the big price. */
  unit?: (billing: PricingRowBilling) => ReactNode;
  /** How the price came about, in one line. */
  explain?: (quote: PricingRowQuote) => ReactNode;
  /** Behind a price in the table. */
  planUnit?: (billing: PricingRowBilling, per: "all" | "each") => string;
  /** What screen readers hear once the number stops changing. */
  announce?: (quote: PricingRowQuote) => string;
  action?: { label: ReactNode; href: string };
  /** Takes the place of the price and the button above the largest plan. */
  overLimit?: { text: string; action?: { label: ReactNode; href: string } };
  /** Shows all plans under the price. */
  showTable?: boolean;
  /** What screen readers call the plan that fits. */
  matchLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** In whole cents, so that ten times $0.10 is a dollar. */
const multiply = (price: number, times: number) =>
  Math.round(price * times * 100) / 100;

/** The plan that fits and what it costs, or nothing above the largest plan. */
function getQuote(
  plans: readonly PricingRowPlan[],
  count: number,
  billing: PricingRowBilling,
  yearlyMonths = 10,
) {
  const plan = plans.find(({ from, to }) => count >= from && count <= to);
  if (!plan) return;
  const monthly = multiply(plan.price, plan.per === "each" ? count : 1);
  const total =
    billing === "yearly" ? multiply(monthly, yearlyMonths) : monthly;
  return { plan, count, monthly, total, yearlyMonths, billing };
}

function explainInEnglish({
  plan: { from, to, price, per },
  count,
  monthly,
  yearlyMonths,
  billing,
  format,
}: PricingRowQuote) {
  if (billing === "yearly") {
    return `${yearlyMonths} months at ${format(monthly)}. The other ${12 - yearlyMonths} are free.`;
  }
  if (per === "each") return `${count} places at ${format(price)} each.`;
  return from === to
    ? "For one place."
    : `The same price from ${from} to ${to} places.`;
}

export function PricingRow({
  title = "Pricing",
  headingLevel = 2,
  sentence = (count) => ["We run", count === 1 ? "place." : "places."],
  countLabel = "Places",
  plans,
  value,
  defaultValue = 1,
  onValueChange,
  billing,
  defaultBilling = "monthly",
  onBillingChange,
  yearlyMonths = 10,
  currency = "USD",
  locale = "en-US",
  billingLabel = "Pay",
  monthlyLabel = "Monthly",
  yearlyLabel = "Yearly, two months free",
  unit = (billing) =>
    billing === "yearly"
      ? "a year, everyone included."
      : "a month, everyone included.",
  explain = explainInEnglish,
  planUnit = (billing, per) =>
    `${per === "each" ? "each " : ""}${billing === "yearly" ? "a year" : "a month"}`,
  announce = ({ count, total, billing, format }) =>
    `${format(total)} ${billing === "yearly" ? "a year" : "a month"} for ${count} ${count === 1 ? "place" : "places"}`,
  action,
  overLimit = { text: "Ring us, we’ll work it out." },
  showTable = true,
  matchLabel = "fits you",
  linkComponent: Link = "a",
  className,
  ...props
}: PricingRowProps) {
  const Heading = `h${headingLevel}` as const;
  const [ownCount, setOwnCount] = useState(defaultValue);
  const [ownBilling, setOwnBilling] = useState(defaultBilling);
  /** The field was emptied. The last price stays while the next is typed. */
  const [empty, setEmpty] = useState(false);
  const count = value ?? ownCount;
  const paid = billing ?? ownBilling;

  const format = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      trailingZeroDisplay: "stripIfInteger",
    }).format(amount);
  const sum = getQuote(plans, count, paid, yearlyMonths);
  const quote = sum && { ...sum, format };
  const [before, after] = sentence(count);
  const button = quote ? action : overLimit.action;
  const spoken = quote ? announce(quote) : overLimit.text;

  return (
    <section
      {...props}
      className={cn(
        "bg-muted px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading className="sr-only">{title}</Heading>
        <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12 xl:gap-x-8">
          <div className="flex min-w-0 flex-col items-start justify-between gap-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-3xl leading-tight font-semibold tracking-[-0.02em] md:text-4xl lg:gap-x-4 xl:text-5xl">
              <span>{before}</span>
              <NumberStepper
                aria-label={countLabel}
                size="lg"
                min={1}
                max={9999}
                value={empty ? null : count}
                onValueChange={(next) => {
                  setEmpty(next === null);
                  if (next === null) return;
                  setOwnCount(next);
                  onValueChange?.(next);
                }}
                className="w-44 shrink-0 tracking-normal"
              />
              <span>{after}</span>
            </div>
            <SegmentedControl
              label={billingLabel}
              value={paid}
              onValueChange={(next) => {
                const billing = next === "yearly" ? "yearly" : "monthly";
                setOwnBilling(billing);
                onBillingChange?.(billing);
              }}
              options={[
                { value: "monthly", label: monthlyLabel },
                { value: "yearly", label: yearlyLabel },
              ]}
              className="max-w-full bg-secondary"
            />
          </div>

          <div className="min-w-0 lg:col-span-5">
            {/* As tall with a price as without one, so the button stays put. */}
            <div className="min-h-27 max-[359px]:min-h-33 md:min-h-30 xl:min-h-33">
              {quote ? (
                <>
                  <p className="flex flex-col items-start">
                    <Price
                      amount={quote.total}
                      locale={locale}
                      currency={currency}
                      format={format}
                    />
                    <span className="text-lg xl:text-xl xl:leading-7">
                      {unit(paid)}
                    </span>
                  </p>
                  <p className="mt-2 text-base text-pretty text-muted-foreground tabular-nums">
                    {explain(quote)}
                  </p>
                </>
              ) : (
                <p className="text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance md:text-4xl">
                  {overLimit.text}
                </p>
              )}
            </div>
            {button && (
              <Link
                href={button.href}
                className={getButtonClass({
                  size: "lg",
                  className: "mt-6 w-full px-4 tabular-nums sm:w-auto sm:px-6",
                })}
              >
                {button.label}
              </Link>
            )}
          </div>
        </div>
        <Announcer text={spoken} />

        {showTable && (
          <ul className="mt-10 grid overflow-hidden rounded-xl border border-border text-card-foreground max-lg:divide-y max-lg:divide-border lg:mt-12 lg:auto-cols-fr lg:grid-flow-col lg:divide-x lg:divide-border">
            {plans.map((plan) => {
              const { name, price, per = "all", detail } = plan;
              const fits = plan === quote?.plan;
              return (
                <li
                  key={name}
                  className={cn(
                    "min-w-0 p-4 transition-colors duration-(--duration) ease-(--ease) motion-reduce:transition-none md:max-lg:grid md:max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:max-lg:gap-x-6 md:p-6 xl:p-8",
                    // The plan that fits is the brightest of them, in both modes.
                    fits
                      ? "bg-[light-dark(var(--card),var(--secondary))]"
                      : "bg-[light-dark(var(--muted),var(--card))]",
                  )}
                >
                  <div className="max-md:flex max-md:flex-wrap max-md:items-baseline max-md:justify-between max-md:gap-x-4">
                    <p className="flex items-center gap-2 text-xl leading-tight font-semibold wrap-anywhere">
                      {name}
                      {fits && (
                        <>
                          <svg
                            aria-hidden
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-5 shrink-0 text-primary"
                          >
                            <path d="m4 10.5 4 4 8-9" />
                          </svg>
                          <span className="sr-only">, {matchLabel}</span>
                        </>
                      )}
                    </p>
                    <p className="text-base tabular-nums md:mt-2">
                      <span className="font-semibold">
                        {format(
                          multiply(price, paid === "yearly" ? yearlyMonths : 1),
                        )}
                      </span>{" "}
                      {planUnit(paid, per)}
                    </p>
                  </div>
                  {detail && (
                    <p className="mt-2 text-base text-pretty wrap-anywhere text-muted-foreground md:max-lg:mt-0 lg:mt-4">
                      {detail}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Plain text until it changes, so the first price is there without a script. */
function Price({
  amount,
  locale,
  currency,
  format,
}: {
  amount: number;
  locale: string;
  currency: string;
  format: (amount: number) => string;
}) {
  const [first] = useState(amount);
  const [changed, setChanged] = useState(false);
  if (!changed && amount !== first) setChanged(true);

  return (
    <span className="text-5xl leading-none font-bold tracking-[-0.03em] tabular-nums md:text-6xl md:leading-none xl:text-7xl xl:leading-none">
      {changed ? (
        <CountUp
          value={amount}
          from={first}
          duration={250}
          locale={locale}
          decimals={Number.isInteger(amount) ? 0 : 2}
          format={{ style: "currency", currency }}
        />
      ) : (
        format(amount)
      )}
    </span>
  );
}

/** Says the price once the number has stood still for half a second. */
function Announcer({ text }: { text: string }) {
  const [said, setSaid] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSaid(text), 500);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <p role="status" className="sr-only">
      {said}
    </p>
  );
}
