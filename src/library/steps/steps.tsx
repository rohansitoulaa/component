import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StepsItem = {
  /** When it happens, such as "7:30" or "Noon". */
  when?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
};

export interface StepsProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. Steps are one below it. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** Two to seven, in the order they happen. */
  items: readonly StepsItem[];
  /** One photo, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** What stands before each step: its `when`, its number or nothing. */
  marker?: "time" | "number" | "none";
  /** The ground of the page, or a quiet one. */
  tone?: "plain" | "muted";
}

export function Steps({
  title,
  headingLevel = 2,
  description,
  items,
  image,
  marker = "time",
  tone = "plain",
  className,
  ...props
}: StepsProps) {
  const Heading = `h${headingLevel}` as const;
  const ItemHeading = `h${headingLevel + 1}` as "h3";
  const hasMarkers =
    marker === "number" ||
    (marker === "time" && items.some(({ when }) => when !== undefined));

  return (
    <section
      {...props}
      className={cn(
        "px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        tone === "muted" ? "bg-muted" : "bg-background",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-8 md:gap-y-10 lg:grid-cols-12 xl:gap-x-8">
        <div
          className={cn(
            "min-w-0 lg:col-span-4 lg:self-start",
            // In a low window its end would never come into view.
            "lg:[@media(min-height:44rem)]:sticky lg:[@media(min-height:44rem)]:top-(--steps-top,7rem)",
            image &&
              "grid gap-8 md:max-lg:grid-cols-2 md:max-lg:items-end md:max-lg:gap-6",
          )}
        >
          <div className="min-w-0">
            <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
              {title}
            </Heading>
            {description && (
              <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-4">
                {description}
              </p>
            )}
          </div>
          {image && (
            <div
              className={cn(
                "relative aspect-4/3 overflow-hidden rounded-xl [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                tone === "muted" ? "bg-background" : "bg-muted",
              )}
            >
              {image}
            </div>
          )}
        </div>

        {/* Safari only reads a list without markers as one with the role. */}
        <ol
          role="list"
          className="grid min-w-0 content-start gap-8 md:gap-0 md:divide-y md:divide-border lg:col-span-7 lg:col-start-6"
        >
          {items.map(({ when, title: name, text }, index) => (
            <li
              key={index}
              className={cn(
                "min-w-0 md:py-6 md:first:pt-0 md:last:pb-0 xl:py-8",
                hasMarkers &&
                  "md:grid md:grid-cols-[8rem_minmax(0,1fr)] md:gap-x-6 xl:gap-x-8",
              )}
            >
              {hasMarkers && (
                <p className="mb-1 text-sm wrap-anywhere text-muted-foreground tabular-nums md:mb-0 md:text-2xl md:leading-tight">
                  {marker === "number" ? index + 1 : when}
                </p>
              )}
              <div className="min-w-0">
                <ItemHeading className="text-xl leading-tight font-semibold text-balance wrap-anywhere xl:text-2xl xl:leading-tight">
                  {name}
                </ItemHeading>
                {text && (
                  <p className="mt-2 max-w-[60ch] text-base text-pretty wrap-anywhere">
                    {text}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
