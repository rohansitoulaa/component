import type {
  ComponentProps,
  CSSProperties,
  ElementType,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type RoadListItem = {
  id: string;
  /** Where it is on the line: 21 is 21 minutes up. If one has none, there is no line. */
  at?: number;
  /** What stands there instead of the number, such as "9:30". */
  atLabel?: string;
  /** The link, if there is an `href`. */
  name: ReactNode;
  /** Its page. The whole row can be clicked. */
  href?: string;
  /** What is odd about it, or why it doesn't fit. Links in it work. */
  text?: ReactNode;
  /** The facts, quieter: how many sleep there. */
  detail?: ReactNode;
  /** An `<img>`, cropped to 16:10. Without one its number takes the place. */
  image?: ReactNode;
  /** The whole price in the currency's smallest unit: 54300 is €543. */
  price?: number;
  /** The price is where it starts. */
  from?: boolean;
  /** What the price is for. It also stands alone, where there is no price yet. */
  priceDetail?: ReactNode;
  /** One button or link, such as "Keep". */
  action?: ReactNode;
};

export type RoadListPlace = {
  at: number;
  atLabel?: string;
  text: ReactNode;
};

export interface RoadListProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** Without one, pass `aria-label`. */
  title?: ReactNode;
  /** The heading's level on the page. The rows are one below it. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** At the end of the heading, such as a field for the order. */
  aside?: ReactNode;
  /** One to sixty. They are put in the order of the line. */
  items: readonly RoadListItem[];
  /** What you pass on the way. Only with a line. */
  between?: readonly RoadListPlace[];
  /** Under the first number. */
  unit?: string;
  /** What screen readers say for a number. */
  getAtText?: (at: number, atLabel?: string) => string;
  /** With pictures, or short rows without any. */
  size?: "large" | "small";
  /** How wide the pictures get on a wide screen: 340 or 420 pixels. */
  imageSize?: "medium" | "large";
  /** New rows are on their way. Those there are dimmed, and if there are none, grey ones stand in. */
  loading?: boolean;
  /** Before a price that is where it starts. */
  fromLabel?: string;
  /** A code such as EUR or GBP. */
  currency?: string;
  /** How prices are written, such as en-GB. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const columns = {
  medium: "lg:grid-cols-[21.25rem_minmax(0,1fr)]",
  large:
    "lg:grid-cols-[21.25rem_minmax(0,1fr)] xl:grid-cols-[26.25rem_minmax(0,1fr)]",
};

type Row = { item?: RoadListItem; place?: RoadListPlace };

/** All in the order of the line. A place comes before a house at the same number. */
function getRows(
  items: readonly RoadListItem[],
  between: readonly RoadListPlace[],
  hasLine: boolean,
): Row[] {
  if (!hasLine) return items.map((item) => ({ item }));
  return [
    ...between.map((place): Row => ({ place })),
    ...items.map((item): Row => ({ item })),
  ].sort((a, b) => getAt(a) - getAt(b));
}
const getAt = ({ item, place }: Row) => item?.at ?? place?.at ?? 0;

export function RoadList({
  title,
  headingLevel = 2,
  description,
  aside,
  items,
  between = [],
  unit = "min",
  getAtText = (at, atLabel) =>
    atLabel ?? `${at} ${at === 1 ? "minute" : "minutes"} up`,
  size = "large",
  imageSize = "medium",
  loading = false,
  fromLabel = "from",
  currency = "EUR",
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: RoadListProps) {
  const Heading = `h${headingLevel}` as const;
  const RowHeading = title ? (`h${headingLevel + 1}` as "h3") : Heading;
  const money = getMoney(currency, locale);
  const large = size === "large";
  const alone = large && items.length === 1;
  const hasLine = items.length > 0 && items.every(({ at }) => at !== undefined);
  const rows = getRows(items, between, hasLine);
  const longest = Math.max(
    unit.length * 0.8,
    ...rows.map((row) => {
      const { atLabel } = row.item ?? row.place ?? {};
      return (atLabel ?? String(getAt(row))).length;
    }),
  );

  return (
    <section
      {...props}
      aria-busy={loading || undefined}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        {(title || aside) && (
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8">
            <div className="min-w-0">
              {title && (
                <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl">
                  {title}
                </Heading>
              )}
              {description && (
                <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {aside && <div className="min-w-0 text-base">{aside}</div>}
          </div>
        )}
        {loading && items.length === 0 && (
          <Waiting large={large} columns={columns[imageSize]} />
        )}
        {rows.length > 0 && (
          <ol
            // Safari leaves out lists without marks, and this one has an order.
            role="list"
            style={{ "--rail": `${longest * 0.7}rem` } as CSSProperties}
            className={cn(
              "transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
              loading && "opacity-60",
            )}
          >
            {rows.map((row, index) => {
              const { item, place } = row;
              const isLast = index === rows.length - 1;
              const at = getAt(row);
              const atLabel = (item ?? place)?.atLabel;
              return (
                <li
                  key={item ? `item-${item.id}` : `place-${index}`}
                  className={cn(
                    "group relative min-w-0 [--below:0px]",
                    !isLast &&
                      (large || place ? "[--below:2rem]" : "[--below:1.5rem]"),
                    hasLine &&
                      "grid grid-cols-[var(--rail)_1.25rem_minmax(0,1fr)] gap-x-2 lg:gap-x-3",
                  )}
                >
                  {hasLine && (
                    <>
                      <p className="pt-1 text-end text-lg leading-7 font-semibold tabular-nums">
                        <span className="sr-only">
                          {getAtText(at, atLabel)}
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "whitespace-nowrap",
                            place && "font-normal text-muted-foreground",
                          )}
                        >
                          {atLabel ?? at}
                        </span>
                        {index === 0 && !atLabel && unit && (
                          <span
                            aria-hidden
                            className="block text-sm leading-none font-normal text-muted-foreground"
                          >
                            {unit}
                          </span>
                        )}
                      </p>
                      <Stop
                        kind={item ? "item" : "place"}
                        isLink={Boolean(item?.href)}
                        isFirst={index === 0}
                        isLast={isLast}
                      />
                    </>
                  )}
                  <div
                    className={cn(
                      "min-w-0",
                      hasLine && "lg:ps-3",
                      !isLast && "pb-(--below)",
                    )}
                  >
                    {place && (
                      <p className="max-w-[60ch] pt-1 text-base leading-7 text-pretty wrap-anywhere text-muted-foreground">
                        {place.text}
                      </p>
                    )}
                    {item && (
                      <div
                        className={cn(
                          "min-w-0",
                          large
                            ? "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-x-6 lg:gap-x-8"
                            : "gap-x-8 md:flex md:justify-between",
                          alone && "md:grid-cols-2",
                          large && !alone && columns[imageSize],
                        )}
                      >
                        {large && (
                          <div className="relative aspect-16/10 overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                            {item.image ?? (
                              <p
                                // Both are said in the row already.
                                aria-hidden
                                className="absolute inset-0 flex items-end p-4 text-5xl leading-none font-semibold tracking-[-0.02em] wrap-anywhere text-muted-foreground tabular-nums md:p-6"
                              >
                                {hasLine ? (atLabel ?? at) : item.name}
                              </p>
                            )}
                          </div>
                        )}
                        <div
                          className={cn(
                            "min-w-0",
                            large && "max-md:mt-3",
                            large &&
                              !alone &&
                              "lg:grid lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-x-8",
                            !large &&
                              "md:flex md:grow md:justify-between md:gap-x-8",
                          )}
                        >
                          <div className="min-w-0">
                            <RowHeading
                              className={cn(
                                "font-semibold tracking-[-0.01em] text-balance wrap-anywhere",
                                large
                                  ? "text-2xl leading-9 lg:text-3xl lg:leading-9"
                                  : "text-xl leading-9",
                              )}
                            >
                              {item.href ? (
                                // The link's own box covers the whole row.
                                <Link
                                  href={item.href}
                                  className="decoration-1 underline-offset-4 outline-none group-hover:underline after:absolute after:inset-x-0 after:top-0 after:bottom-(--below) after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
                                >
                                  {item.name}
                                </Link>
                              ) : (
                                item.name
                              )}
                            </RowHeading>
                            {item.text && (
                              <div className="mt-1 max-w-[52ch] text-base text-pretty wrap-anywhere [&_a]:relative [&_a]:z-1 [&_a]:rounded-sm [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:hover:decoration-2 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring">
                                {item.text}
                              </div>
                            )}
                            {item.detail && (
                              <p className="mt-2 max-w-[52ch] text-base text-pretty wrap-anywhere text-muted-foreground">
                                {item.detail}
                              </p>
                            )}
                          </div>
                          <End
                            item={item}
                            beside={!alone}
                            price={
                              item.price === undefined
                                ? undefined
                                : money.format(item.price)
                            }
                            fromLabel={fromLabel}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

/** What it costs and what to do with it: under the words, and at the end of a wide row. */
function End({
  item: { from, priceDetail, action },
  price,
  fromLabel,
  beside,
}: {
  item: RoadListItem;
  price?: string;
  fromLabel: string;
  beside: boolean;
}) {
  if (price === undefined && !priceDetail && !action) return null;
  return (
    <div
      className={cn(
        "mt-3 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3",
        beside && "lg:mt-0 lg:flex-col lg:flex-nowrap lg:items-end lg:text-end",
      )}
    >
      {(price !== undefined || priceDetail) && (
        <p
          className={cn(
            "flex min-w-0 flex-wrap items-baseline gap-x-2",
            beside && "lg:block",
          )}
        >
          {price !== undefined && (
            <span className="text-2xl leading-9 font-semibold tabular-nums lg:text-3xl lg:leading-9">
              {from && (
                <span className="text-base font-normal">{fromLabel} </span>
              )}
              {price}
            </span>
          )}{" "}
          {priceDetail && (
            <span className="text-base text-pretty wrap-anywhere text-muted-foreground lg:block">
              {priceDetail}
            </span>
          )}
        </p>
      )}
      {action && <div className="relative z-1 shrink-0">{action}</div>}
    </div>
  );
}

/** One stop with its piece of the line, which goes from the first one to the last. */
function Stop({
  kind,
  isLink,
  isFirst,
  isLast,
}: {
  kind: "item" | "place";
  isLink: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div aria-hidden className="relative">
      {!(isFirst && isLast) && (
        <span
          className={cn(
            "absolute start-1/2 w-1 -translate-x-1/2 bg-primary rtl:translate-x-1/2 forced-colors:bg-[CanvasText]",
            isFirst ? "top-4.5" : "top-0",
            // One pixel over the next piece, so no gap shows between two.
            isLast ? "h-4.5" : "-bottom-px",
          )}
        />
      )}
      <span
        className={cn(
          "absolute start-1/2 top-4.5 -translate-1/2 rounded-full border-primary rtl:translate-x-1/2",
          kind === "place"
            ? "size-2.5 bg-primary forced-colors:bg-[CanvasText]"
            : "size-5 border-4 bg-background",
          isLink &&
            "transition-colors duration-150 ease-(--ease) group-hover:bg-primary group-has-[a:focus-visible]:bg-primary",
        )}
      />
    </div>
  );
}

/** As tall as the rows that will come. */
function Waiting({ large, columns }: { large: boolean; columns: string }) {
  return (
    <div aria-hidden className="space-y-8">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className={cn(
            "ps-14 lg:ps-16",
            large &&
              "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-x-6 lg:gap-x-8",
            large && columns,
          )}
        >
          {large && <div className="aspect-16/10 rounded-xl bg-muted" />}
          <div className={cn("space-y-3", large && "max-md:mt-3")}>
            <div className="h-9 w-2/5 rounded-md bg-muted" />
            <div className="h-6 w-4/5 rounded-md bg-muted" />
            <div className="h-6 w-3/5 rounded-md bg-muted" />
            <div className="h-9 w-1/3 rounded-md bg-muted lg:hidden" />
          </div>
        </div>
      ))}
    </div>
  );
}

export type RoadStripStop = {
  at: number;
  label: string;
};

export interface RoadStripProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** The one that is marked. */
  at: number;
  /** What it is called on the strip. */
  label?: string;
  /** At least the two ends. Those in between stand above the line. */
  stops: readonly RoadStripStop[];
  /** After the numbers of the ends. */
  unit?: string;
  /** After the number of the marked one. */
  atUnit?: string;
}

/** How wide a letter is, in rem, for the small text here. */
function getLetter(letter: string) {
  if (letter > "\u2e7f") return 0.95;
  if (/[iljtfrI1 .,:;'’|!()-]/.test(letter)) return 0.34;
  if (/[mwMW@%]/.test(letter)) return 0.86;
  return /\p{Lu}/u.test(letter) ? 0.68 : 0.54;
}

/** A little more than most fonts need. A label that needs more is cut, so two
    never touch in any font. */
const getWidth = (text: string) =>
  Math.min(
    [...text].reduce((sum, letter) => sum + getLetter(letter), 0),
    11,
  );

type Label = {
  /** From 0 at the start of the line to 1 at its end. */
  place: number;
  width: number;
  /** Half of its dot, which stays inside the strip too. In rem. */
  half: number;
};

/** The space between two labels, in rem. */
const gap = 0.75;
/** Wider than any strip, in rem. */
const widest = 140;

/** The narrowest strip on which these two never touch, or none. Each label is
    over its stop, but stays inside the strip. */
function getLeast(one: Label, other: Label) {
  const getStart = ({ place, width, half }: Label, room: number) => {
    const middle = half + place * (room - 2 * half);
    return Math.max(Math.min(middle - width / 2, room - width), 0);
  };
  for (let room = widest; room > 0; room -= 0.5) {
    const [a, b] = [getStart(one, room), getStart(other, room)];
    if (a < b + other.width + gap && b < a + one.width + gap) {
      return room === widest ? Infinity : room + 0.5;
    }
  }
  return 0;
}

/** The narrowest strip that has room for a label beside those that matter more. */
const getRoom = (label: Label, others: readonly Label[]) =>
  Math.max(0, ...others.map((other) => getLeast(label, other)));

export function RoadStrip({
  at,
  label = "Here",
  stops,
  unit = "min",
  atUnit = "min up",
  className,
  ...props
}: RoadStripProps) {
  const sorted = stops.toSorted((a, b) => a.at - b.at);
  const low = Math.min(at, sorted[0]?.at ?? at);
  const high = Math.max(at, sorted.at(-1)?.at ?? at);
  const getPlace = (number: number) =>
    high === low ? 0 : (number - low) / (high - low);

  const here: Label = {
    place: getPlace(at),
    // Bold letters are wider.
    width: Math.max(getWidth(label), getWidth(`${at} ${atUnit}`)) * 1.1,
    half: 1,
  };
  const marks = sorted.map((stop, index) => {
    const isEnd = index === 0 || index === sorted.length - 1;
    const number = `${stop.at} ${unit}`;
    const width = Math.max(getWidth(stop.label), isEnd ? getWidth(number) : 0);
    return {
      ...stop,
      isEnd,
      number,
      place: getPlace(stop.at),
      width,
      half: 0.375,
    };
  });
  const ends = marks.filter(({ isEnd }) => isEnd);
  const below = ends.map((mark, index) => ({
    ...mark,
    room: getRoom(mark, [here, ...ends.slice(0, index)]),
  }));
  const inside = marks.filter(({ isEnd }) => !isEnd);
  const above = inside.map((mark, index) => ({
    ...mark,
    room: getRoom(mark, inside.slice(0, index)),
  }));

  return (
    <div
      {...props}
      className={cn(
        "@container w-full min-w-0 text-start text-sm text-foreground",
        className,
      )}
    >
      <ol role="list" className="sr-only">
        {[
          ...marks.map((mark) => ({
            at: mark.at,
            text: `${mark.label}, ${mark.number}`,
            isHere: false,
          })),
          { at, text: `${label}, ${at} ${atUnit}`, isHere: true },
        ]
          .sort((a, b) => a.at - b.at)
          .map(({ text, isHere }, index) => (
            <li key={index} aria-current={isHere ? "location" : undefined}>
              {text}
            </li>
          ))}
      </ol>
      <div aria-hidden>
        {above.some(({ room }) => room < Infinity) && (
          <div className="relative h-7">
            {above.map((mark, index) => (
              <StripLabel key={index} {...mark}>
                {mark.label}
              </StripLabel>
            ))}
          </div>
        )}
        <div className="relative h-8">
          <span className="absolute inset-x-1 top-1/2 h-1 -translate-y-1/2 bg-primary forced-colors:bg-[CanvasText]" />
          {[...below, ...above].map(({ place, isEnd, room }, index) => (
            <span
              key={index}
              style={{
                insetInlineStart: `calc(${place} * (100% - 0.75rem))`,
                // A dot between the ends goes when its name does.
                width: isEnd ? undefined : getShown(room, "0.75rem"),
              }}
              className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-primary forced-colors:bg-[CanvasText]"
            />
          ))}
          <span
            style={{
              insetInlineStart: `calc(${here.place} * (100% - 2rem))`,
            }}
            className="absolute top-0 size-8 rounded-full border-4 border-primary bg-background"
          />
        </div>
        <div className="relative mt-1 h-10">
          {below.map((mark, index) => (
            <StripLabel key={index} {...mark}>
              {mark.label}
              <span className="block text-muted-foreground tabular-nums">
                {mark.number}
              </span>
            </StripLabel>
          ))}
          <StripLabel {...here} room={0}>
            <span className="font-semibold">
              {label}
              <span className="block tabular-nums">
                {at} {atUnit}
              </span>
            </span>
          </StripLabel>
        </div>
      </div>
    </div>
  );
}

/** This width, or none on a strip that is narrower than `room`. */
const getShown = (room: number, width: string) =>
  room === Infinity
    ? 0
    : room > 0
      ? `clamp(0px, (100cqw - ${room}rem) * 999, ${width})`
      : width;

/** Over its stop and inside the strip. Where the strip has no room for it, it is 0 wide. */
function StripLabel({
  place,
  width,
  half,
  room,
  children,
}: Label & { room: number; children: ReactNode }) {
  const middle = `${half * (1 - 2 * place)}rem + ${place * 100}cqw`;
  return (
    <span
      style={
        {
          insetInlineStart: `calc(${middle})`,
          maxWidth: getShown(room, `${width.toFixed(2)}rem`),
          translate: `calc(var(--way) * max(-1 * (${middle}), min(-50%, 100cqw - (${middle}) - 100%)))`,
          textAlign: place === 0 ? "start" : place === 1 ? "end" : "center",
        } as CSSProperties
      }
      className="absolute top-0 w-max truncate leading-5 [--way:1] rtl:[--way:-1]"
    >
      {children}
    </span>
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
