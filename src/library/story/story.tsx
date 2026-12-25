import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StoryProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The first sentence of the story, not "About us". */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One to five. */
  paragraphs: readonly ReactNode[];
  /** One photo, such as an `<img>`. It is cropped to fit. Without one the text gets wider. */
  image?: ReactNode;
  /** The people in it, each with what they do. */
  list?: readonly { name: ReactNode; text: ReactNode }[];
  /** What screen readers call the list. */
  listLabel?: string;
  /** Which side the photo is on, from a tablet up. */
  imageSide?: "end" | "start";
  /** Sets the first paragraph one size larger. */
  lead?: boolean;
}

export function Story({
  title,
  headingLevel = 2,
  paragraphs,
  image,
  list = [],
  listLabel = "Who’s who",
  imageSide = "end",
  lead = false,
  className,
  ...props
}: StoryProps) {
  const Heading = `h${headingLevel}` as const;
  const left = image && imageSide === "start";

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-8 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-y-10 xl:gap-x-8 xl:gap-y-12">
        <Heading
          className={cn(
            "text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance wrap-anywhere md:col-span-12 md:text-5xl md:leading-[1.05] xl:text-6xl xl:leading-[1.05]",
            image ? "lg:col-span-7" : "lg:col-span-10",
            left && "lg:col-start-6",
          )}
        >
          {title}
        </Heading>
        {image && (
          <div
            className={cn(
              "relative aspect-4/3 overflow-hidden rounded-xl bg-muted md:col-span-5 md:row-start-2 md:aspect-4/5 md:self-start lg:row-span-2 lg:row-start-1 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
              left ? "md:col-start-1" : "md:col-start-8",
            )}
          >
            {image}
          </div>
        )}
        <div
          className={cn(
            "min-w-0 md:row-start-2",
            !image
              ? "md:col-span-10 lg:col-span-8"
              : left
                ? "md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-6"
                : "md:col-span-7 lg:col-span-6",
          )}
        >
          <div className="grid max-w-[65ch] gap-6 text-lg text-pretty wrap-anywhere xl:text-xl xl:leading-8">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={cn(
                  lead && index === 0 && "text-xl xl:text-2xl xl:leading-9",
                )}
              >
                {paragraph}
              </p>
            ))}
          </div>
          {list.length > 0 && (
            <ul
              aria-label={listLabel}
              className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2 md:mt-10 xl:mt-12 xl:gap-x-8"
            >
              {list.map(({ name, text }, index) => (
                <li key={index} className="min-w-0 text-base wrap-anywhere">
                  <span className="block font-semibold">{name}</span>
                  <span className="block text-pretty text-muted-foreground">
                    {text}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
