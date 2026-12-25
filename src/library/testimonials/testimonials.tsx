"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type TestimonialsItem = {
  /** What happened, in their words. Without quote marks. */
  quote: ReactNode;
  name: ReactNode;
  /** What was done and where, not a job title. */
  detail?: ReactNode;
  /** An `<img>` of the work or the place, never a face that isn't theirs. */
  image?: ReactNode;
};

export interface TestimonialsProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** Two to five. One alone is set larger, across the page. */
  items: readonly TestimonialsItem[];
  /** Which side the picture is on, on wide screens. */
  imageSide?: "end" | "start";
  /** The size of the quotes on wide screens, in pixels. */
  quoteSize?: number;
  /** The marks around a quote. */
  marks?: readonly [open: string, close: string];
}

export function Testimonials({
  title,
  headingLevel = 2,
  items,
  imageSide = "end",
  quoteSize = 28,
  marks = ["“", "”"],
  className,
  ...props
}: TestimonialsProps) {
  const Heading = `h${headingLevel}` as const;
  const list = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const isAlone = items.length === 1;
  /** Beside the quotes. One quote alone would leave a hole there. */
  const hasImages = !isAlone && items.some(({ image }) => image);
  const shown = Math.min(current, items.length - 1);
  // Between quotes, or without a picture of its own, the last one stays.
  const picture = items.slice(0, shown + 1).findLastIndex(({ image }) => image);
  const visible =
    picture >= 0 ? picture : items.findIndex(({ image }) => image);

  useEffect(() => {
    const box = list.current;
    if (!box || !hasImages) return;
    // A line across the middle of the screen. The quote it touches is on.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setCurrent([...box.children].indexOf(target));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const item of box.children) observer.observe(item);
    return () => observer.disconnect();
  }, [hasImages, items.length]);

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
          "mx-auto grid w-full max-w-7xl gap-x-6 xl:gap-x-8",
          hasImages && "lg:grid-cols-12",
        )}
      >
        <div
          className={cn(
            "min-w-0",
            hasImages && "lg:col-span-5",
            hasImages && imageSide === "start" && "lg:col-start-8",
          )}
        >
          <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
            {title}
          </Heading>
          <ul
            ref={list}
            style={{ "--quote": `${quoteSize / 16}rem` } as CSSProperties}
            className={cn(
              "mt-8 grid gap-12 md:mt-10 xl:mt-12",
              isAlone
                ? "md:mt-8 xl:mt-8"
                : hasImages
                  ? "md:max-lg:gap-16 lg:gap-20"
                  : "md:grid-cols-2 md:gap-x-12 md:gap-y-16 lg:gap-x-16",
            )}
          >
            {items.map(({ quote, name, detail, image }, index) => (
              <li
                key={index}
                className={cn(
                  "min-w-0",
                  image &&
                    !isAlone &&
                    "md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center md:max-lg:gap-8",
                )}
              >
                {image && (
                  <div
                    className={cn(
                      "relative mb-6 aspect-4/3 overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                      isAlone
                        ? "md:mb-10 md:aspect-5/2 lg:aspect-3/1"
                        : "md:mb-0 lg:hidden",
                    )}
                  >
                    {image}
                  </div>
                )}
                <figure
                  className={cn(
                    "min-w-0 transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                    hasImages && index !== shown && "lg:text-muted-foreground",
                    isAlone &&
                      "lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6 xl:gap-x-8",
                  )}
                >
                  <blockquote
                    className={cn(
                      "relative leading-snug text-pretty wrap-anywhere",
                      isAlone
                        ? "text-2xl md:text-3xl md:leading-snug lg:col-span-8 lg:text-[length:calc(var(--quote)*1.4)] lg:leading-tight"
                        : "text-xl lg:text-(length:--quote)",
                    )}
                  >
                    {/* It hangs outside, so the words keep one edge. */}
                    <span className="absolute right-full pr-[0.08em]">
                      {marks[0]}
                    </span>
                    {quote}
                    {marks[1]}
                  </blockquote>
                  <figcaption
                    className={cn(
                      "mt-4 text-base",
                      isAlone && "lg:col-span-3 lg:col-start-10 lg:mt-0",
                    )}
                  >
                    <span className="block font-semibold">{name}</span>
                    {detail && (
                      <span className="block text-muted-foreground">
                        {detail}
                      </span>
                    )}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>

        {hasImages && (
          <div
            className={cn(
              "hidden min-w-0 lg:col-span-6 lg:block",
              imageSide === "start"
                ? "lg:col-start-1 lg:row-start-1"
                : "lg:col-start-7",
            )}
          >
            <div className="sticky top-[max(1.5rem,calc((100svh-48rem)/2))] aspect-4/5 max-h-[min(48rem,calc(100svh-3rem))] w-full overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
              {items.map(
                ({ image }, index) =>
                  image && (
                    <div
                      key={index}
                      aria-hidden={index !== visible}
                      className={cn(
                        "absolute inset-0 transition-opacity duration-300 ease-(--ease) motion-reduce:duration-150",
                        index !== visible && "opacity-0",
                      )}
                    >
                      {image}
                    </div>
                  ),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
