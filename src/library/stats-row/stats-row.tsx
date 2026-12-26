"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Alert } from "@/library/alert/alert";
import { Skeleton } from "@/library/skeleton/skeleton";
import { StatCard, type StatCardProps } from "@/library/stat-card/stat-card";

export type StatsRowItem = Pick<
  StatCardProps,
  | "value"
  | "missingText"
  | "format"
  | "change"
  | "changeLabel"
  | "goodWhen"
  | "data"
  | "dataLabel"
> & {
  /** What the number counts. */
  title: string;
};

export interface StatsRowProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. The cards are one below it. */
  headingLevel?: 1 | 2 | 3;
  /** Which days the figures are from, in words. */
  period?: ReactNode;
  /** Three or four figures. The first is the one people come for. */
  items: readonly StatsRowItem[];
  /** What each change is measured against, unless a figure says so itself. */
  changeLabel?: string;
  /** Gives the first figure twice the room. */
  lead?: boolean;
  /** Beside the title, such as a choice between a week and a month. */
  action?: ReactNode;
  /** Shows grey shapes in place of the cards. `items` still says how many, with any values. */
  loading?: boolean;
  /** What screen readers hear while it loads. */
  loadingLabel?: string;
  /** Takes the place of the figures when they couldn't be had. Say what to do, or put a button in it. */
  error?: ReactNode;
  /** The language numbers are written for. */
  locale?: string;
  /** How long the counting takes, in milliseconds. With 0 the figures are there at once. */
  duration?: number;
}

export function StatsRow({
  title,
  headingLevel = 2,
  period,
  items,
  changeLabel,
  lead = true,
  action,
  loading = false,
  loadingLabel = "Getting the figures",
  error,
  locale = "en",
  duration = 900,
  className,
  ...props
}: StatsRowProps) {
  const Heading = `h${headingLevel}` as const;
  const isOdd = items.length % 2 === 1;

  return (
    <section
      {...props}
      aria-busy={loading || undefined}
      className={cn(
        "@container bg-background px-4 py-6 text-foreground md:px-8 md:py-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <Heading className="text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere">
            {title}
          </Heading>
          {period && (
            <p className="mt-1 text-pretty wrap-anywhere text-muted-foreground">
              {period}
            </p>
          )}
        </div>
        {action}
      </div>
      {error ? (
        <Alert tone="danger" title={error} className="mt-4 md:mt-6" />
      ) : (
        <ul
          className={cn(
            "mt-4 grid grid-cols-2 gap-3 md:mt-6 @3xl:gap-4",
            columns[(lead ? 1 : 0) + items.length] ?? "@3xl:grid-cols-4",
          )}
        >
          {items.map((item, index) => {
            const isLead = lead && index === 0;
            return (
              <li
                key={item.title}
                className={cn(
                  "min-w-0",
                  // Alone in its row on a phone, when they don't come in pairs.
                  index === 0 && (isOdd || lead) && "col-span-2",
                  lead && !isOdd && index === items.length - 1 && "col-span-2",
                  isLead ? "@3xl:col-span-2" : "@3xl:col-span-1",
                )}
              >
                <Skeleton
                  shape="block"
                  loading={loading}
                  label={index === 0 ? loadingLabel : undefined}
                  className="h-full rounded-2xl *:first:h-full"
                >
                  <StatCard
                    {...item}
                    changeLabel={item.changeLabel ?? changeLabel}
                    headingLevel={(headingLevel + 1) as 2 | 3 | 4}
                    locale={locale}
                    duration={duration}
                    className="h-full"
                  />
                </Skeleton>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** By how many columns' worth of figures there are. */
const columns: Record<number, string> = {
  2: "@3xl:grid-cols-2",
  3: "@3xl:grid-cols-3",
  5: "@3xl:grid-cols-5",
};
