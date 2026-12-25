"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

const icons = {
  beds: "M3 18v-6h18v6M3 15.5h18M5 12V7h14v5M9 12v-2h6v2",
  baths:
    "M3 12h18v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 12V6.5a2 2 0 0 1 4 0M7 18v2M17 18v2",
  area: "M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6",
};

export interface PropertyCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** Where the home is. This is the card's heading. */
  address: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Where the card leads. All of it is one link. */
  href?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** A photo of the home, such as an `<img>`. It is cropped to fit. */
  photo?: ReactNode;
  /** The asking price, or the rent. */
  price?: number;
  /** The words after a rent, such as "a month". */
  priceUnit?: string;
  /** What shows when there is no price. */
  noPriceLabel?: string;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language numbers are written for. */
  locale?: string;
  /** The words on the sign, such as "For sale" or "Sold". Without them there is no sign. */
  status?: string;
  /** No longer available. The sign goes quiet and the photo fades back. */
  closed?: boolean;
  /** How many bedrooms. */
  beds?: number;
  /** How many bathrooms. */
  baths?: number;
  /** How large the home is. */
  area?: number;
  /** The unit after the area. */
  areaUnit?: string;
  /** The words under the numbers. */
  labels?: { beds: string; baths: string; area: string };
}

export function PropertyCard({
  address,
  headingLevel = 3,
  href,
  linkComponent: Link = "a",
  photo,
  price,
  priceUnit,
  noPriceLabel = "Price on request",
  currency = "USD",
  locale = "en",
  status,
  closed = false,
  beds,
  baths,
  area,
  areaUnit = "sq ft",
  labels = { beds: "Beds", baths: "Baths", area: "Area" },
  className,
  ...props
}: PropertyCardProps) {
  const Heading = `h${headingLevel}` as const;
  const reducedMotion = useReducedMotion();
  const number = new Intl.NumberFormat(locale);
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const facts = [
    { key: "beds", value: beds },
    { key: "baths", value: baths },
    { key: "area", value: area },
  ] as const;
  const known = facts.filter(({ value }) => value !== undefined);
  const lifted = reducedMotion
    ? { opacity: 0 }
    : { y: "-110%", rotate: -5, opacity: 1 };

  return (
    <article
      {...props}
      className={cn(
        "group relative flex w-full min-w-0 flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        href &&
          "transition-[border-color] duration-(--duration) ease-(--ease) has-focus-visible:border-input hover:border-input motion-reduce:transition-none",
        className,
      )}
    >
      <div className="flex flex-col gap-1 p-5 pb-4">
        <p
          className={cn(
            "text-2xl font-semibold wrap-anywhere tabular-nums",
            closed && "text-muted-foreground",
          )}
        >
          {price === undefined ? noPriceLabel : money.format(price)}
          {price !== undefined && priceUnit && (
            <span className="text-base font-normal"> {priceUnit}</span>
          )}
        </p>
        <Heading className="text-base font-medium text-pretty wrap-anywhere">
          {href ? (
            // The link's own box covers the whole card.
            <Link
              href={href}
              className="decoration-2 underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
            >
              {address}
            </Link>
          ) : (
            address
          )}
        </Heading>
      </div>

      <div
        data-failed={photo ? undefined : ""}
        ref={(box) => {
          // It may have failed before React was listening.
          const image = box?.querySelector("img");
          if (box && image?.complete && image.naturalWidth === 0) {
            box.dataset.failed = "";
          }
        }}
        onErrorCapture={(event) => {
          event.currentTarget.dataset.failed = "";
        }}
        onLoadCapture={(event) => {
          // The icon below loads too, being an svg.
          if (event.target instanceof HTMLImageElement) {
            delete event.currentTarget.dataset.failed;
          }
        }}
        className={cn(
          "group/photo relative aspect-3/2 shrink-0 overflow-hidden bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover [&_img]:transition-opacity [&_img]:duration-(--duration) [&_img]:ease-(--ease) data-failed:[&_img]:opacity-0! motion-reduce:[&_img]:transition-none",
          closed && "[&_img]:opacity-55",
          known.length === 0 && "rounded-b-[calc(var(--radius)*1.8-1px)]",
        )}
      >
        {photo}
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute top-1/2 left-1/2 hidden size-12 -translate-1/2 text-muted-foreground group-data-failed/photo:block"
        >
          <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6" />
        </svg>
        <div className="absolute inset-x-5 top-0 grid justify-items-start">
          <AnimatePresence initial={false}>
            {status && (
              <motion.div
                key={status}
                // It hangs from the top edge, so it swings from there too.
                className="col-start-1 row-start-1 flex min-w-0 max-w-full origin-top flex-col"
                initial={lifted}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                exit={{
                  ...lifted,
                  transition: { duration: reducedMotion ? 0.1 : 0.18 },
                }}
                transition={
                  reducedMotion
                    ? { duration: 0.15 }
                    : { type: "spring", duration: 0.6, bounce: 0.3 }
                }
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex justify-between px-4",
                    closed ? "text-card" : "text-primary",
                  )}
                >
                  <span className="h-4 w-0.5 bg-current" />
                  <span className="h-4 w-0.5 bg-current" />
                </span>
                <span
                  className={cn(
                    "rounded-lg px-4 py-2 text-base font-semibold wrap-anywhere",
                    closed
                      ? "bg-card text-card-foreground"
                      : "bg-primary text-primary-foreground",
                  )}
                >
                  {status}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {known.length > 0 && (
        <dl className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-3 p-5 pt-4">
          {known.map(({ key, value }) => (
            <div key={key} className="grid">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mb-1.5 size-6 text-muted-foreground"
              >
                <path d={icons[key]} />
              </svg>
              <dt className="row-start-3 text-sm text-muted-foreground">
                {labels[key]}
              </dt>
              <dd className="row-start-2 text-base font-semibold whitespace-nowrap tabular-nums">
                {number.format(value ?? 0)}
                {key === "area" && ` ${areaUnit}`}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
