import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ArticleListArticle = {
  title: ReactNode;
  href: string;
  /** One line. Only the first article shows it. */
  summary?: ReactNode;
  /** The photo, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** When it came out, as YYYY-MM-DD. Only the first article shows it. */
  date?: string;
  /** How long it takes to read. */
  minutes?: number;
};

export interface ArticleListProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. Articles are one below it. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  /** Up to six. The first one is the lead. */
  articles: readonly ArticleListArticle[];
  /** The words for the reading time. */
  formatMinutes?: (minutes: number) => ReactNode;
  /** Draws a mug beside the reading time, as full as the tea it takes. */
  showMug?: boolean;
  /** The lead's side on a wide screen. */
  leadSide?: "start" | "end";
  /** Shows the small photos in the list. */
  thumbnails?: boolean;
  /** The language the date is written in. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** How many minutes a mug of tea lasts. */
const minutesPerMug = 8;

/** To the nearest half, which is as well as anyone measures tea. */
function toMugs(minutes: number) {
  return Math.round((minutes / minutesPerMug) * 2) / 2;
}

function inTea(minutes: number) {
  const mugs = toMugs(minutes);
  const time = `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  if (minutes < 3) return `${time}, a few sips`;
  if (mugs === 0.5) return `${time}, about half a mug`;
  if (mugs === 1) return `${time}, about a mug`;
  if (mugs === 1.5) return `${time}, a mug and a half`;
  return `${time}, about ${Math.round(mugs)} mugs`;
}

const link =
  "decoration-2 underline-offset-4 outline-none after:absolute after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-ring group-hover:underline";

const picture =
  "relative overflow-hidden rounded-xl bg-background [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover [&_img]:transition-[scale] [&_img]:duration-300 [&_img]:ease-(--ease) motion-safe:pointer-fine:group-hover:[&_img]:scale-[1.02] motion-reduce:[&_img]:transition-none";

export function ArticleList({
  title,
  headingLevel = 2,
  articles,
  formatMinutes = inTea,
  showMug = true,
  leadSide = "start",
  thumbnails = true,
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: ArticleListProps) {
  const Heading = `h${headingLevel}` as const;
  const ItemHeading = `h${headingLevel + 1}` as "h3";
  const [lead, ...rest] = articles;
  const alone = rest.length === 0;
  const published = lead?.date ? new Date(lead.date) : undefined;
  const isDated = published !== undefined && !isNaN(published.getTime());

  function getTime(minutes: number | undefined) {
    if (minutes === undefined) return null;
    return (
      <span className="inline-flex items-start gap-2 text-balance">
        {showMug && <Mug level={minutes / minutesPerMug} />}
        {formatMinutes(minutes)}
      </span>
    );
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-muted px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
          {title}
        </Heading>
        <div className="mt-8 grid gap-x-6 gap-y-8 md:mt-10 lg:grid-cols-12 xl:mt-12 xl:gap-x-8">
          {lead && (
            <article
              className={cn(
                "group relative grid min-w-0 content-start gap-x-6 gap-y-4 xl:gap-x-8",
                // Beside its photo until the list needs that room.
                lead.image && "md:grid-cols-12",
                alone
                  ? "lg:col-span-12"
                  : "lg:col-span-7 lg:flex lg:flex-col xl:gap-y-6",
                !alone && leadSide === "end" && "lg:order-last lg:col-start-6",
              )}
            >
              {lead.image && (
                <div className={cn("aspect-4/3 md:col-span-7", picture)}>
                  {lead.image}
                </div>
              )}
              <div className="flex min-w-0 flex-col gap-3 md:col-span-5">
                <ItemHeading className="line-clamp-3 text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-3xl md:leading-tight xl:text-4xl xl:leading-tight">
                  <Link href={lead.href} className={cn(link, "after:-inset-2")}>
                    {lead.title}
                  </Link>
                </ItemHeading>
                {lead.summary && (
                  <p className="max-w-[60ch] text-lg text-pretty wrap-anywhere">
                    {lead.summary}
                  </p>
                )}
                {(isDated || lead.minutes !== undefined) && (
                  <p className="flex flex-wrap gap-x-6 gap-y-1 text-base text-muted-foreground tabular-nums">
                    {getTime(lead.minutes)}
                    {isDated && (
                      <time dateTime={lead.date}>
                        {new Intl.DateTimeFormat(locale, {
                          day: "numeric",
                          month: "long",
                          timeZone: "UTC",
                        }).format(published)}
                      </time>
                    )}
                  </p>
                )}
              </div>
            </article>
          )}
          {!alone && (
            <ul
              className={cn(
                "min-w-0 divide-y divide-border border-t border-border lg:col-span-4 lg:border-t-0",
                leadSide === "end" ? "lg:col-start-1" : "lg:col-start-9",
              )}
            >
              {rest.map(({ title: name, href, image, minutes }) => (
                <li
                  key={href}
                  className="group relative flex items-start justify-between gap-4 py-5 lg:first:pt-0"
                >
                  <div className="flex min-w-0 flex-col gap-2">
                    <ItemHeading className="line-clamp-3 text-xl leading-snug font-semibold text-balance wrap-anywhere">
                      <Link
                        href={href}
                        className={cn(link, "after:-inset-x-2 after:inset-y-2")}
                      >
                        {name}
                      </Link>
                    </ItemHeading>
                    {minutes !== undefined && (
                      <p className="text-base text-muted-foreground tabular-nums">
                        {getTime(minutes)}
                      </p>
                    )}
                  </div>
                  {thumbnails && image && (
                    <div
                      className={cn(
                        "size-24 shrink-0 md:size-28 lg:size-24 xl:size-28",
                        picture,
                      )}
                    >
                      {image}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/** A mug seen from the side. More than one mug is a full one. */
function Mug({ level }: { level: number }) {
  // Never quite empty and never over the rim.
  const height = Math.min(Math.max(level, 0.15), 1) * 9;
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      className="mt-0.5 size-5 shrink-0"
    >
      <path
        d={`M4.5 ${15 - height}h8V14a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 14Z`}
        fill="currentColor"
        opacity={0.55}
      />
      <path
        d="M3 4h11v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Zm11 2.5h1.5a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2H14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
