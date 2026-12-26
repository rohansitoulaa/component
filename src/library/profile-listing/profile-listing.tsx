"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button, getButtonClass } from "@/library/button/button";
import { StayCard, type StayCardProps } from "@/library/stay-card/stay-card";

export type ProfileListingItem = Pick<
  StayCardProps,
  | "name"
  | "href"
  | "photos"
  | "place"
  | "details"
  | "price"
  | "total"
  | "nights"
  | "saved"
  | "defaultSaved"
  | "onSavedChange"
>;

export interface ProfileListingProps extends Omit<
  ComponentProps<"section">,
  "about" | "children"
> {
  /** The host or the business. */
  name: ReactNode;
  /** The heading's level on the page. The listings are one below it. */
  headingLevel?: 1 | 2;
  /** An `<img>` or `next/image` of the place. It is cropped to 21:9, and to 4:3 on a phone. */
  cover?: ReactNode;
  /** Two or three sentences in their own words. */
  about?: ReactNode;
  /** The average out of five, and how many it comes from. Leave it out while there are none. */
  rating?: { value: number; count: number; href?: string };
  /** Said in place of the rating while there are no reviews. With null there is neither. */
  noRating?: ReactNode;
  /** The words for the number of reviews. */
  ratingLabel?: (count: number) => string;
  /** Up to three facts, such as since when and how fast they answer. */
  facts?: readonly { value: ReactNode; label: ReactNode }[];
  /** How to ask them something. */
  contact?: { label: string; href: string };
  listingsTitle: ReactNode;
  listings: readonly ProfileListingItem[];
  /** Said when nothing is offered now. */
  listingsEmpty?: ReactNode;
  /** How many show before the button. */
  showFirst?: number;
  /** On the button that shows the rest. */
  moreLabel?: (count: number) => string;
  /** The shape of the listings. */
  shape?: StayCardProps["shape"];
  /** The words after a price. */
  priceUnit?: string;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language numbers are written for. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function ProfileListing({
  name,
  headingLevel = 1,
  cover,
  about,
  rating,
  noRating = "No reviews yet",
  ratingLabel = (count) => (count === 1 ? "review" : "reviews"),
  facts = [],
  contact,
  listingsTitle,
  listings,
  listingsEmpty = "Nothing to book right now.",
  showFirst = 6,
  moreLabel = (count) => `Show ${count} more`,
  shape = "square",
  priceUnit = "a night",
  currency = "USD",
  locale = "en",
  linkComponent: Link = "a",
  className,
  ...props
}: ProfileListingProps) {
  const Heading = `h${headingLevel}` as const;
  const ListHeading = `h${headingLevel + 1}` as "h2" | "h3";
  const [showsAll, setShowsAll] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const shown = showsAll ? listings : listings.slice(0, showFirst);
  const rest = listings.length - shown.length;
  const hasRating = rating && rating.count > 0;
  const showsRating = hasRating || (noRating !== null && noRating !== false);
  const numbers = new Intl.NumberFormat(locale);
  const average = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  function showRest() {
    flushSync(() => setShowsAll(true));
    // The button has gone, so the focus goes to the first new one.
    const next = grid.current?.children[showFirst] as HTMLElement | undefined;
    (next?.querySelector("a") ?? next)?.focus();
  }

  const reviews = hasRating && (
    <>
      {numbers.format(rating.count)} {ratingLabel(rating.count)}
    </>
  );

  return (
    <section
      {...props}
      className={cn("bg-background text-foreground", className)}
    >
      {cover && (
        <div className="relative aspect-4/3 w-full overflow-hidden bg-muted md:aspect-21/9 md:max-h-[28rem] [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
          {cover}
        </div>
      )}
      <div className="px-4 py-8 md:px-8 md:py-12 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
              {name}
            </Heading>
            <div className="min-w-0">
              {about && (
                <p className="max-w-prose text-pretty wrap-anywhere">{about}</p>
              )}
              {contact && (
                <Link
                  href={contact.href}
                  className={getButtonClass({
                    size: "lg",
                    className: cn("max-md:w-full", about && "mt-5"),
                  })}
                >
                  {contact.label}
                </Link>
              )}
            </div>
          </div>
          {(showsRating || facts.length > 0) && (
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-6 md:mt-12 md:flex md:gap-x-16">
              {showsRating && (
                <div className="flex min-w-0 flex-col-reverse justify-end">
                  <dt className="text-sm text-muted-foreground">
                    {!hasRating ? (
                      noRating
                    ) : rating.href ? (
                      <Link
                        href={rating.href}
                        className="relative rounded-sm underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.5"
                      >
                        {reviews}
                      </Link>
                    ) : (
                      reviews
                    )}
                  </dt>
                  <dd className="flex items-center gap-1.5 text-2xl font-semibold tabular-nums">
                    <svg
                      aria-hidden
                      viewBox="0 0 20 20"
                      fill={hasRating ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      className="size-5 shrink-0"
                    >
                      <path d="m10 2.2 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" />
                    </svg>
                    {hasRating ? (
                      <>
                        {average.format(rating.value)}
                        <span className="sr-only"> / 5</span>
                      </>
                    ) : (
                      <span aria-hidden>0</span>
                    )}
                  </dd>
                </div>
              )}
              {facts.map(({ value, label }, index) => (
                <div
                  key={index}
                  className="flex min-w-0 flex-col-reverse justify-end"
                >
                  <dt className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="text-2xl font-semibold wrap-anywhere tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <ListHeading className="mt-10 text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:mt-14 md:text-3xl">
            {listingsTitle}
          </ListHeading>
          {listings.length === 0 ? (
            <p className="mt-3 text-muted-foreground">{listingsEmpty}</p>
          ) : (
            <ul
              ref={grid}
              className="mt-5 grid gap-4 sm:grid-cols-2 md:mt-8 md:gap-6 lg:grid-cols-3"
            >
              {shown.map((listing, index) => (
                <li
                  key={`${listing.name} ${index}`}
                  tabIndex={listing.href ? undefined : -1}
                  className="grid min-w-0 outline-hidden"
                >
                  <StayCard
                    {...listing}
                    headingLevel={(headingLevel + 2) as 3 | 4}
                    shape={shape}
                    priceUnit={priceUnit}
                    currency={currency}
                    locale={locale}
                    className="w-full max-w-none"
                  />
                </li>
              ))}
            </ul>
          )}
          {rest > 0 && (
            <Button
              variant="outline"
              size="lg"
              onClick={showRest}
              className="mt-8 max-md:w-full"
            >
              {moreLabel(rest)}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
