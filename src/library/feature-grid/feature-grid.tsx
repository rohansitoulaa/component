import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FeatureGridItem = {
  /** What the reader has seen, in their words. */
  title: ReactNode;
  /** What it usually turns out to be. */
  description: ReactNode;
  /** A price or a time, on a line of its own. */
  detail?: ReactNode;
  /** Makes the whole item a link. */
  href?: string;
};

export interface FeatureGridProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The heading, best as a question the items answer. */
  title: ReactNode;
  /** The heading's level on the page. Items are one below it. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  /** Three to six. */
  items: readonly FeatureGridItem[];
  /** One tall photo, such as an `<img>`. It is cropped to fit. Without one the items take the whole width. */
  image?: ReactNode;
  /** How many items stand side by side on a wide screen. Without a photo there is always room for three. */
  columns?: 2 | 3;
  /** The photo's side on a wide screen. */
  imageSide?: "start" | "end";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function FeatureGrid({
  title,
  headingLevel = 2,
  items,
  image,
  columns = 2,
  imageSide = "start",
  linkComponent: Link = "a",
  className,
  ...props
}: FeatureGridProps) {
  const Heading = `h${headingLevel}` as const;
  const ItemHeading = `h${headingLevel + 1}` as "h3";

  return (
    <section
      {...props}
      className={cn(
        "bg-muted px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 md:grid-cols-12 md:grid-rows-[auto_1fr] xl:gap-x-8">
        <Heading
          className={cn(
            "text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl",
            image ? "md:col-span-7 lg:col-span-8" : "md:col-span-12",
            image && imageSide === "start" && "md:col-start-6 lg:col-start-5",
          )}
        >
          {title}
        </Heading>
        {image && (
          // At least 4:5, and as tall as the items when they need more.
          <div
            className={cn(
              "relative mt-8 aspect-4/3 overflow-hidden rounded-xl bg-background md:col-span-5 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-auto md:before:block md:before:pt-[125%] lg:col-span-4 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
              imageSide === "start"
                ? "md:col-start-1"
                : "md:col-start-8 lg:col-start-9",
            )}
          >
            {image}
          </div>
        )}
        <ul
          className={cn(
            "mt-2 grid content-start gap-x-6 divide-y divide-border md:mt-6 lg:mt-10 lg:gap-y-10 lg:divide-y-0 xl:mt-12 xl:gap-x-8",
            image
              ? "md:col-span-7 lg:col-span-8 lg:grid-cols-2"
              : "md:col-span-12 md:grid-cols-2 md:gap-y-8 md:divide-y-0 lg:grid-cols-3",
            image && imageSide === "start" && "md:col-start-6 lg:col-start-5",
            image && columns === 3 && "xl:grid-cols-3",
          )}
        >
          {items.map(({ title: name, description, detail, href }, index) => (
            <li
              key={index}
              className={cn(
                "group relative flex flex-col gap-2 py-6 lg:py-0",
                !image && "md:py-0",
              )}
            >
              <ItemHeading className="text-xl leading-tight font-semibold text-balance wrap-anywhere xl:text-2xl xl:leading-tight">
                {href ? (
                  // The link's own box covers the whole item.
                  <Link
                    href={href}
                    className="underline decoration-muted-foreground/50 decoration-1 underline-offset-4 outline-none after:absolute after:-inset-x-2 after:inset-y-2 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-ring lg:after:-inset-2 group-hover:decoration-foreground group-hover:decoration-2"
                  >
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </ItemHeading>
              <p className="max-w-[65ch] text-base text-pretty wrap-anywhere text-muted-foreground xl:text-lg">
                {description}
              </p>
              {detail && (
                <p className="text-base font-semibold tabular-nums xl:text-lg">
                  {detail}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
