"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type CallToActionLink = { label: ReactNode; href: string };

export interface CallToActionProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** A moment they know, in one line. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** What happens after they press it. */
  description?: ReactNode;
  /** The one thing to do. */
  action: CallToActionLink;
  /** For who isn't ready yet. */
  quietAction?: CallToActionLink;
  /** A line across the page, a photo to the screen's edge, or a dark panel. */
  layout?: "line" | "photo" | "panel";
  /** An `<img>` for the photo layout, cropped to fit. */
  image?: ReactNode;
  /** What renders the links, such as `Link` from next/link. */
  linkComponent?: ElementType;
}

export function CallToAction({
  title,
  headingLevel = 2,
  description,
  action,
  quietAction,
  layout = "line",
  image,
  linkComponent: Link = "a",
  className,
  ...props
}: CallToActionProps) {
  const Heading = `h${headingLevel}` as const;
  const text = description && (
    <p className="max-w-[48ch] text-lg text-pretty wrap-anywhere text-muted-foreground xl:text-xl">
      {description}
    </p>
  );
  const actions = (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link
        href={action.href}
        className={getButtonClass({ size: "lg", className: "max-sm:w-full" })}
      >
        {action.label}
      </Link>
      {quietAction && (
        <Link
          href={quietAction.href}
          className="inline-flex min-h-11 max-w-full min-w-0 items-center rounded-md text-base wrap-anywhere font-medium underline decoration-muted-foreground decoration-1 underline-offset-4 transition-[text-decoration-color] duration-(--duration) ease-(--ease) hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {quietAction.label}
        </Link>
      )}
    </div>
  );

  if (layout === "photo" && image) {
    return (
      <section
        {...props}
        className={cn(
          "@container grid bg-muted text-foreground lg:min-h-[36rem] lg:grid-cols-12",
          className,
        )}
      >
        <div className="relative aspect-4/3 overflow-hidden bg-muted md:aspect-21/9 lg:order-last lg:col-span-7 lg:aspect-auto [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
          {image}
        </div>
        <div className="flex min-w-0 flex-col justify-end px-4 py-12 md:px-8 md:py-16 lg:col-span-5 lg:pr-12 xl:py-20 xl:pl-[max(5rem,calc((100cqw-80rem)/2))]">
          <Heading className="text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
            {title}
          </Heading>
          {text && <div className="mt-3 md:mt-4">{text}</div>}
          <div className="mt-8">{actions}</div>
        </div>
      </section>
    );
  }

  if (layout === "panel") {
    return (
      <section
        {...props}
        className={cn(
          "bg-background px-4 py-12 md:px-8 md:py-16 xl:px-20 xl:py-20",
          className,
        )}
      >
        {/* The class is for projects that set the mode with one. */}
        <div className="dark mx-auto grid w-full max-w-7xl gap-x-6 gap-y-12 rounded-2xl bg-card p-6 text-foreground [color-scheme:dark] md:p-8 lg:min-h-96 lg:grid-cols-12 lg:p-12 xl:gap-x-8">
          <Heading className="min-w-0 text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl lg:col-span-7 xl:text-5xl">
            {title}
          </Heading>
          <div className="min-w-0 space-y-6 self-end lg:col-span-4 lg:col-start-9">
            {text}
            {actions}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading className="text-5xl leading-none font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-7xl xl:text-8xl">
          {title}
        </Heading>
        <div className="mt-8 grid items-end gap-x-6 gap-y-8 md:mt-12 lg:grid-cols-12 xl:gap-x-8">
          <div className="min-w-0 lg:col-span-6">{text}</div>
          <div className="min-w-0 lg:col-span-5 lg:col-start-8">{actions}</div>
        </div>
      </div>
    </section>
  );
}
