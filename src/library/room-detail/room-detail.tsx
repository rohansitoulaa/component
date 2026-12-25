"use client";

import {
  useId,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export interface RoomDetailProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The room, or a sentence with it: "Room 5 looks into the garden." */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  /** For one night, in whole units: 145 is £145. */
  price?: number;
  /** After the price, such as "a night, breakfast in". */
  priceUnit?: ReactNode;
  /** The price is where it starts. */
  from?: boolean;
  /** Before a price that is where it starts. */
  fromLabel?: string;
  /** What it is like, one entry for each paragraph. */
  paragraphs?: readonly ReactNode[];
  /** What people ring about: the bed, the water, the window, the stairs. */
  facts?: readonly { name: ReactNode; text: ReactNode }[];
  /** One to eight, such as `<img>`, cropped to fit. */
  photos?: readonly ReactNode[];
  /** What the photos are called for a screen reader. */
  photosLabel?: string;
  /** Which photo is in view on a phone. */
  getPhotoText?: (index: number, count: number) => string;
  /** Where to book it. */
  action?: { label: ReactNode; href: string };
  /** A line under the button. */
  note?: ReactNode;
  /** The photos' side from a tablet up. On a phone they are on top. */
  imageSide?: "start" | "end";
  /** A code such as GBP or EUR. */
  currency?: string;
  /** How prices are written, such as en-GB. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** From here on the photos are under each other, and nothing is swiped. */
const wide = "(min-width: 48rem)";
const subscribe = (onChange: () => void) => {
  const query = matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function RoomDetail({
  title,
  headingLevel = 1,
  price,
  priceUnit = "a night",
  from,
  fromLabel = "from",
  paragraphs = [],
  facts = [],
  photos = [],
  photosLabel = "Photos",
  getPhotoText = (index, count) => `${index} of ${count}`,
  action,
  note,
  imageSide = "start",
  currency = "GBP",
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: RoomDetailProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const [index, setIndex] = useState(0);
  const isWide = useSyncExternalStore(
    subscribe,
    () => matchMedia(wide).matches,
    () => false,
  );
  const none = photos.length === 0;
  const single = photos.length === 1;
  const several = photos.length > 1;
  const atStart = imageSide === "start";

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      className={cn(
        "bg-background pb-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        none && "pt-12",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 md:grid-cols-12 xl:gap-x-8">
        {!none && (
          <div
            className={cn(
              "relative flex min-w-0 flex-col md:col-span-7 md:row-start-1",
              !atStart && "md:col-start-6",
            )}
          >
            <ul
              // Swiped on a phone, so the keyboard has to get into it as well.
              tabIndex={several && !isWide ? 0 : undefined}
              aria-label={photosLabel}
              onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
                // Counts down from 0 in right-to-left pages.
                setIndex(
                  Math.round(Math.abs(scrollLeft) / Math.max(clientWidth, 1)),
                )
              }
              className="peer flex grow snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain outline-none md:flex-col md:gap-6 md:overflow-visible xl:gap-8"
            >
              {photos.map((photo, place) => (
                <li
                  key={place}
                  className={cn(
                    "relative aspect-4/5 w-full shrink-0 snap-center snap-always overflow-hidden bg-muted sm:max-md:aspect-4/3 md:rounded-xl [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                    place > 0 && "md:aspect-4/3",
                    // A single photo is as high as a long text beside it.
                    single && "md:grow",
                  )}
                >
                  {photo}
                </li>
              ))}
            </ul>
            {several && (
              // Over the photos, which would cover the strip's own ring.
              <span
                aria-hidden
                className="pointer-events-none absolute inset-1 rounded-lg ring-2 ring-background outline-2 outline-ring not-peer-focus-visible:hidden ring-inset md:hidden"
              />
            )}
            {several && (
              <p className="pointer-events-none absolute right-4 bottom-4 rounded-md bg-background px-2 py-0.5 text-sm font-medium tabular-nums md:hidden noscript:hidden">
                {getPhotoText(
                  Math.min(index + 1, photos.length),
                  photos.length,
                )}
              </p>
            )}
          </div>
        )}
        <div
          className={cn(
            "min-w-0 px-4 md:row-start-1 md:px-0",
            none ? "md:col-span-8" : "pt-8 md:col-span-5 md:pt-0 lg:col-span-4",
            !none && (atStart ? "lg:col-start-9" : "md:col-start-1"),
          )}
        >
          <div
            className={cn(
              "flex flex-col",
              // A low window would hide the button behind its edge.
              several &&
                "md:top-16 xl:top-20 md:[@media(min-height:44rem)]:sticky",
              single && "md:h-full",
            )}
          >
            <Heading
              id={`${id}-title`}
              className="text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance wrap-anywhere xl:text-5xl xl:leading-[1.05]"
            >
              {title}
            </Heading>
            {price !== undefined && (
              <p className="mt-3 text-lg text-pretty wrap-anywhere tabular-nums md:mt-4 xl:text-xl">
                {from && `${fromLabel} `}
                <span className="font-semibold">
                  {new Intl.NumberFormat(locale, {
                    style: "currency",
                    currency,
                    trailingZeroDisplay: "stripIfInteger",
                  }).format(price)}
                </span>{" "}
                {priceUnit}
              </p>
            )}
            {(action || note) && (
              // Right after the price on a phone, and last on anything wider.
              <div className="mt-6 md:order-last md:mt-8">
                {action && (
                  <Link
                    href={action.href}
                    className={getButtonClass({
                      size: "lg",
                      className: "w-full px-4",
                    })}
                  >
                    {action.label}
                  </Link>
                )}
                {note && (
                  <p className="mt-3 text-sm text-pretty wrap-anywhere text-muted-foreground">
                    {note}
                  </p>
                )}
              </div>
            )}
            {paragraphs.length > 0 && (
              <div className="mt-8 max-w-[65ch] space-y-4 text-lg text-pretty wrap-anywhere md:mt-6">
                {paragraphs.map((paragraph, place) => (
                  <p key={place}>{paragraph}</p>
                ))}
              </div>
            )}
            {facts.length > 0 && (
              // Beside a single photo the button ends where the photo does.
              <div className={cn("pt-8", single && "md:mt-auto")}>
                <dl className="divide-y divide-border border-y border-border text-base">
                  {facts.map(({ name, text }, place) => (
                    <div
                      key={place}
                      className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 py-3"
                    >
                      <dt className="wrap-anywhere text-muted-foreground">
                        {name}
                      </dt>
                      <dd className="text-pretty wrap-anywhere">{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
