import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RoomListRoom = {
  /** What it is called in a sentence, such as "Room 5". It is the link. */
  name: ReactNode;
  /** What sets it apart, in two or three words. */
  detail?: ReactNode;
  /** What it is like, in one true sentence. */
  line?: ReactNode;
  /** For one night, in whole units: 145 is £145. */
  price?: number;
  /** The price is where it starts. */
  from?: boolean;
  /** Its page. The whole room can be clicked. */
  href?: string;
  /** An `<img>`, cropped to fit. Without one its name takes the place. */
  image?: ReactNode;
};

export interface RoomListProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. Rooms are one below it. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** One to nine. */
  rooms: readonly RoomListRoom[];
  /** After the price. */
  priceUnit?: ReactNode;
  /** Before a price that is where it starts. */
  fromLabel?: string;
  /** Where the rest of the rooms are. */
  action?: { label: ReactNode; href: string };
  /** Tall photos of different widths, or small ones that are all the same. */
  size?: "large" | "small";
  /** The side of the wide window in the first row. The next row turns round. */
  wideSide?: "start" | "end";
  /** A code such as GBP or EUR. */
  currency?: string;
  /** How prices are written, such as en-GB. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** How many of twelve columns each room gets. A row has three, and what is
    left over is shared by two, so no room is alone in a row. */
function getColumns(count: number, wideSide: "start" | "end") {
  if (count === 1) return [12];
  const columns: number[] = [];
  let atStart = wideSide === "start";
  while (columns.length < count) {
    const left = count - columns.length;
    if (left === 2 || left === 4) columns.push(6, 6);
    else {
      columns.push(...(atStart ? [6, 3, 3] : [3, 3, 6]));
      atStart = !atStart;
    }
  }
  return columns;
}

const spans: Record<number, string> = {
  3: "lg:col-span-3",
  6: "lg:col-span-6",
  12: "lg:col-span-12",
};

export function RoomList({
  title,
  headingLevel = 2,
  description,
  rooms,
  priceUnit = "a night",
  fromLabel = "from",
  action,
  size = "large",
  wideSide = "start",
  currency = "GBP",
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: RoomListProps) {
  const Heading = `h${headingLevel}` as const;
  const RoomHeading = `h${headingLevel + 1}` as "h3";
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const small = size === "small";
  const columns = getColumns(rooms.length, wideSide);
  const alone = !small && rooms.length === 1;

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-7xl",
          small && "gap-x-6 lg:grid lg:grid-cols-12 xl:gap-x-8",
        )}
      >
        <div className={cn("min-w-0", small && "lg:col-span-4")}>
          <Heading className="max-w-4xl text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
            {title}
          </Heading>
          {description && (
            <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere md:mt-4 xl:text-xl">
              {description}
            </p>
          )}
        </div>
        <div
          className={cn(
            "mt-8 min-w-0 md:mt-10 xl:mt-12",
            small && "lg:col-span-8 lg:mt-0 xl:mt-0",
          )}
        >
          <ul
            className={cn(
              "grid gap-x-6 gap-y-10 md:grid-cols-2 xl:gap-x-8 xl:gap-y-12",
              !small && "lg:grid-cols-12",
              small && rooms.length % 3 === 0 && "xl:grid-cols-3",
            )}
          >
            {rooms.map(
              ({ name, detail, line, price, from, href, image }, index) => (
                <li
                  key={index}
                  className={cn(
                    "group relative min-w-0",
                    !small && spans[columns[index]],
                    // On a tablet two stand side by side, after an odd one.
                    !small &&
                      index === 0 &&
                      rooms.length % 2 === 1 &&
                      "md:max-lg:col-span-2",
                    alone &&
                      "lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6 xl:gap-x-8",
                  )}
                >
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-xl bg-muted",
                      small
                        ? "aspect-4/3"
                        : "aspect-4/5 md:aspect-auto md:h-100 lg:h-110 xl:h-140",
                      alone && "lg:col-span-7",
                    )}
                  >
                    {image ? (
                      <div className="absolute inset-0 transition-[scale] duration-400 ease-(--ease) motion-safe:group-hover:scale-103 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                        {image}
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-end p-4 md:p-6">
                        <p
                          // The same name is the link under it.
                          aria-hidden
                          className={cn(
                            "text-5xl leading-none font-semibold tracking-[-0.02em] wrap-anywhere text-muted-foreground lg:text-4xl lg:leading-none xl:text-5xl xl:leading-none",
                            small ? "line-clamp-2" : "line-clamp-6",
                          )}
                        >
                          {name}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className={cn("mt-4 min-w-0", alone && "lg:col-span-5")}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <RoomHeading className="min-w-0 text-xl leading-snug font-semibold wrap-anywhere">
                        {href ? (
                          // The link's own box covers the whole room.
                          <Link
                            href={href}
                            className="underline-offset-4 outline-none group-hover:underline after:absolute after:-inset-2 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-ring"
                          >
                            {name}
                          </Link>
                        ) : (
                          name
                        )}
                      </RoomHeading>
                      {price !== undefined && (
                        <p className="text-base tabular-nums">
                          {from && `${fromLabel} `}
                          <span className="font-semibold">
                            {money.format(price)}
                          </span>{" "}
                          {priceUnit}
                        </p>
                      )}
                    </div>
                    {detail && (
                      <p className="mt-1 text-base text-pretty wrap-anywhere">
                        {detail}
                      </p>
                    )}
                    {line && (
                      <p className="mt-2 max-w-[48ch] text-base text-pretty wrap-anywhere text-muted-foreground">
                        {line}
                      </p>
                    )}
                  </div>
                </li>
              ),
            )}
          </ul>
          {action && (
            <p className="mt-8 text-lg md:mt-10">
              <Link
                href={action.href}
                className="inline-flex min-h-11 items-center rounded-sm font-medium underline decoration-1 underline-offset-4 wrap-anywhere hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {action.label}
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
