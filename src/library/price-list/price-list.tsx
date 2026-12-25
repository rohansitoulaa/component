import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PriceListItem = {
  /** What the trade calls it. */
  name: ReactNode;
  /** What that is, in the reader's words. */
  text?: ReactNode;
  /** In whole units: 380 is $380. Without one it says `emptyPrice`. */
  price?: number;
  /** The price is where it starts. */
  from?: boolean;
  /** Under the price: how long it takes, or what it is for. */
  detail?: ReactNode;
  /** Makes the whole row a link. */
  href?: string;
};

export type PriceListGroup = {
  title: ReactNode;
  /** What holds for all of its prices. */
  note?: ReactNode;
  items: readonly PriceListItem[];
};

export interface PriceListProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. Groups are one below it. */
  headingLevel?: 1 | 2 | 3 | 4;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** One to five. */
  groups: readonly PriceListGroup[];
  /** A code such as USD, EUR or GBP. */
  currency?: string;
  /** How prices are written, such as en-US. */
  locale?: string;
  /** Before a price that is where it starts. */
  fromLabel?: string;
  /** Where there is no price. */
  emptyPrice?: ReactNode;
  /** Lines between the rows. */
  rowLines?: boolean;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function PriceList({
  title,
  headingLevel = 2,
  description,
  groups,
  currency = "USD",
  locale = "en-US",
  fromLabel = "From",
  emptyPrice = "Ask us",
  rowLines = true,
  linkComponent: Link = "a",
  className,
  ...props
}: PriceListProps) {
  const Heading = `h${headingLevel}` as const;
  const GroupHeading = `h${headingLevel + 1}` as "h3";
  const ItemHeading = `h${headingLevel + 2}` as "h4";
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading className="max-w-4xl text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
          {title}
        </Heading>
        {description && (
          <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-4 xl:text-xl">
            {description}
          </p>
        )}
        <div className="mt-8 grid gap-12 md:mt-10 md:gap-16 xl:mt-12">
          {groups.map(({ title: name, note, items }, index) => (
            <div
              key={index}
              className="grid gap-x-6 gap-y-3 md:gap-y-4 lg:grid-cols-12 xl:gap-x-8"
            >
              <div className="min-w-0 lg:col-span-3 lg:pt-4">
                <GroupHeading className="text-2xl leading-tight font-semibold text-balance wrap-anywhere">
                  {name}
                </GroupHeading>
                {note && (
                  <p className="mt-2 max-w-[60ch] text-base text-pretty wrap-anywhere text-muted-foreground">
                    {note}
                  </p>
                )}
              </div>
              <ul className="min-w-0 lg:col-span-8 lg:col-start-5">
                {items.map(
                  ({ name, text, price, from, detail, href }, index) => (
                    <li
                      key={index}
                      className={cn(
                        // The ground reaches out, so the words keep their edge.
                        "relative -mx-4 grid min-h-16 content-center gap-x-6 gap-y-2 px-4 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:rounded-lg",
                        rowLines &&
                          "not-first:before:absolute not-first:before:inset-x-4 not-first:before:top-0 not-first:before:h-px not-first:before:bg-border",
                        href &&
                          "transition-colors duration-(--duration) ease-(--ease) motion-reduce:transition-none hover:bg-muted active:bg-muted",
                      )}
                    >
                      <div className="min-w-0">
                        <ItemHeading className="text-lg leading-snug font-semibold text-balance wrap-anywhere">
                          {href ? (
                            // The link's own box covers the whole row.
                            <Link
                              href={href}
                              className="underline decoration-muted-foreground/50 decoration-1 underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                            >
                              {name}
                            </Link>
                          ) : (
                            name
                          )}
                        </ItemHeading>
                        {text && (
                          <p className="mt-1 max-w-[60ch] text-base text-pretty wrap-anywhere text-muted-foreground">
                            {text}
                          </p>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 md:max-w-56 md:flex-col md:items-end md:text-right">
                        <p className="text-lg leading-snug font-semibold tabular-nums md:text-2xl md:leading-snug">
                          {price === undefined
                            ? emptyPrice
                            : `${from ? `${fromLabel} ` : ""}${money.format(price)}`}
                        </p>
                        {detail && (
                          <p className="text-base text-pretty wrap-anywhere text-muted-foreground">
                            {detail}
                          </p>
                        )}
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
