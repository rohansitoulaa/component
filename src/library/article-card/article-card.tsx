import type {
  CSSProperties,
  ComponentProps,
  ElementType,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface ArticleCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** Where the card leads. All of it is one link. */
  href: string;
  /** The headline. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** A sentence or two about the article. Leave links out: the card's own link covers them. */
  summary?: ReactNode;
  /** The cover, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** When it came out, as YYYY-MM-DD. Left out when it isn't a date. */
  date?: string;
  /** How long it takes to read. */
  readingMinutes?: number;
  /** The words around the minutes. */
  formatReadingTime?: (minutes: number) => string;
  /** The language the date is written in. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** Where the picture goes. Auto puts it on top, or at the start when the card is wide. */
  layout?: "auto" | "top" | "start" | "end";
  /** How much the picture grows on hover, in percent. */
  zoom?: number;
}

const layouts = {
  auto: {
    row: "flex-col @xl:flex-row",
    picture: "aspect-video @xl:w-2/5",
  },
  top: { row: "flex-col", picture: "aspect-video" },
  start: { row: "flex-row", picture: "aspect-video w-2/5" },
  end: { row: "flex-row-reverse", picture: "aspect-video w-2/5" },
};

export function ArticleCard({
  href,
  title,
  headingLevel = 3,
  summary,
  image,
  date,
  readingMinutes,
  formatReadingTime = (minutes) => `${minutes} min read`,
  locale = "en",
  linkComponent: Link = "a",
  layout = "auto",
  zoom = 5,
  className,
  ...props
}: ArticleCardProps) {
  const Heading = `h${headingLevel}` as const;
  const published = date ? new Date(date) : undefined;
  const dated = published !== undefined && !isNaN(published.getTime());

  return (
    <article
      {...props}
      className={cn(
        "group @container relative w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base transition-[border-color] duration-(--duration) ease-(--ease) has-focus-visible:border-input hover:border-input motion-reduce:transition-none",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-full overflow-hidden rounded-[calc(var(--radius)*1.8-1px)]",
          layouts[layout].row,
        )}
      >
        {image && (
          <div
            style={{ "--zoom": 1 + zoom / 100 } as CSSProperties}
            className={cn(
              "relative shrink-0 overflow-hidden bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover [&_img]:transition-[scale] [&_img]:duration-[calc(var(--duration)*1.5)] [&_img]:ease-(--ease) motion-safe:group-has-focus-visible:[&_img]:scale-(--zoom) motion-safe:group-hover:[&_img]:scale-(--zoom)",
              layouts[layout].picture,
            )}
          >
            {image}
          </div>
        )}
        <div className="flex min-w-0 grow flex-col gap-2 p-5 @md:p-6">
          <Heading className="text-xl font-semibold text-balance wrap-anywhere">
            {/* The link's own box covers the whole card. */}
            <Link
              href={href}
              className="decoration-2 underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
            >
              {title}
            </Link>
          </Heading>
          {summary && (
            <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
              {summary}
            </p>
          )}
          {(dated || readingMinutes !== undefined) && (
            <p className="mt-auto flex flex-wrap gap-x-4 pt-3 text-sm">
              {dated && (
                <time dateTime={date}>
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: "long",
                    timeZone: "UTC",
                  }).format(published)}
                </time>
              )}
              {readingMinutes !== undefined && (
                <span className="text-muted-foreground">
                  {formatReadingTime(readingMinutes)}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
