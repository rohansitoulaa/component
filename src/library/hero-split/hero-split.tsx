"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type HeroSplitAction = { label: ReactNode; href: string };

export type HeroSplitTag = {
  /** What is in the photo. */
  label: ReactNode;
  price?: ReactNode;
  /** Where to buy it. */
  href: string;
};

export interface HeroSplitProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** Nine words or fewer. It has less than half the width. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two short sentences. */
  description?: ReactNode;
  /** One or two links that look like buttons. The first is the main one. */
  actions?: readonly HeroSplitAction[];
  /** The photo, such as an `<img>`. It is cropped to fit. Without one the text has the whole width. */
  image?: ReactNode;
  /** The name and price of what is in the photo, on a plate at its foot. */
  tag?: HeroSplitTag;
  /** The photo's shape on a phone. At 4:3 the buttons are on the first screen of a small one too. */
  phoneShape?: "4:5" | "4:3";
  /** The photo's side from a tablet up. On a phone it is always on top. */
  imageSide?: "end" | "start";
  /** Lets the photo run off the side of the screen. Off, it ends with the page's columns. */
  bleed?: boolean;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/* The page's columns with what is left over on both sides as columns of their
   own, so a photo can reach the edge of the screen without measuring it. */
const columns =
  "[--gap:1.5rem] [--side:2rem] xl:[--gap:2rem] xl:[--side:5rem] [--room:calc(min(80rem,100%-2*var(--side))+var(--gap))]";

export function HeroSplit({
  title,
  headingLevel = 1,
  description,
  actions = [],
  image,
  tag,
  phoneShape = "4:5",
  imageSide = "end",
  bleed = true,
  linkComponent: Link = "a",
  className,
  ...props
}: HeroSplitProps) {
  const Heading = `h${headingLevel}` as const;
  const atEnd = imageSide === "end";

  return (
    <section
      {...props}
      className={cn(
        "grid bg-background pb-12 text-foreground md:pb-16 xl:pb-20",
        columns,
        atEnd
          ? "md:grid-cols-[minmax(0,1fr)_calc(var(--room)*5/12)_calc(var(--room)*7/12-var(--gap))_minmax(0,1fr)]"
          : "md:grid-cols-[minmax(0,1fr)_calc(var(--room)*7/12-var(--gap))_calc(var(--room)*5/12)_minmax(0,1fr)]",
        image ? !bleed && "md:pt-8" : "pt-12 md:pt-16 xl:pt-20",
        className,
      )}
    >
      <div
        className={cn(
          "min-w-0 px-4 md:row-start-1 md:self-center md:px-0",
          image && "pt-8 md:py-8",
          !image
            ? "md:col-span-2 md:col-start-2"
            : atEnd
              ? "md:col-start-2 md:pr-(--gap)"
              : "md:col-start-3 md:pl-(--gap)",
        )}
      >
        <Heading className="max-w-4xl text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-5xl md:leading-[1.05] xl:text-6xl xl:leading-[1.05]">
          {title}
        </Heading>
        {description && (
          <p className="mt-4 max-w-md text-lg text-pretty wrap-anywhere md:mt-6 xl:text-xl">
            {description}
          </p>
        )}
        {actions.length > 0 && (
          // Two that don't fit side by side stack at full width.
          <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
            {actions.map(({ label, href }, index) => (
              <Link
                key={href}
                href={href}
                className={getButtonClass({
                  variant: index === 0 ? "primary" : "secondary",
                  size: "lg",
                  className: "grow px-4 md:grow-0 xl:px-6",
                })}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
      {image && (
        <div
          className={cn(
            // Never so tall that the plate at its foot leaves the first screen.
            "relative order-first min-w-0 overflow-hidden bg-muted sm:aspect-4/3 md:row-start-1 md:aspect-auto md:min-h-[clamp(30rem,100svh-5rem,35rem)] lg:min-h-[clamp(30rem,100svh-5rem,40rem)] xl:min-h-[clamp(30rem,100svh-5rem,45rem)] [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
            phoneShape === "4:3" ? "aspect-4/3" : "aspect-4/5",
            atEnd ? "md:col-start-3" : "md:col-start-2",
            !bleed && "md:rounded-xl",
            bleed &&
              (atEnd
                ? "md:col-end-5 md:rounded-bl-xl"
                : "md:col-start-1 md:col-end-3 md:rounded-br-xl"),
          )}
        >
          {image}
          {tag && (
            <Link
              href={tag.href}
              className="absolute bottom-4 left-4 flex min-h-12 max-w-[calc(100%-2rem)] flex-wrap items-center gap-x-1.5 rounded-lg bg-background px-4 py-2 text-lg leading-snug transition-[background-color,scale] duration-(--duration) ease-(--ease) wrap-anywhere focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color] motion-reduce:duration-150 md:bottom-6 md:left-6 hover:bg-accent hover:text-accent-foreground"
            >
              <span className="underline decoration-1 underline-offset-4">
                {tag.label}
              </span>
              {tag.price && (
                <>
                  <span className="sr-only">, </span>
                  <span className="font-semibold tabular-nums">
                    {tag.price}
                  </span>
                </>
              )}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
