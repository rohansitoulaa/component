"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { SearchField } from "@/library/search-field/search-field";

export type NotFoundPlace = {
  label: ReactNode;
  href: string;
  /** What is there, in a few words. */
  text?: ReactNode;
};

export interface NotFoundProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** That there is nothing here, said the way the business talks. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  /** How it may have happened, and what to do. */
  description?: ReactNode;
  /** Where people most likely wanted to go. Three is enough. */
  places?: readonly NotFoundPlace[];
  /** Stands above the places. */
  placesTitle?: ReactNode;
  search?: {
    /** The page that shows the results. The words arrive there as `?q=`. */
    action: string;
    /** What is being searched, for screen readers. */
    label?: string;
    placeholder?: string;
    buttonLabel?: ReactNode;
    /** What the words are called in the address, instead of `q`. */
    name?: string;
  };
  /** Stands before the number. */
  phoneText?: ReactNode;
  /** The number as people read it, and its `tel:` link. */
  phone?: { label: ReactNode; href: string };
  /** What renders the links, such as `Link` from next/link. */
  linkComponent?: ElementType;
}

export function NotFound({
  title,
  headingLevel = 1,
  description,
  places = [],
  placesTitle = "Most people want one of these",
  search,
  phoneText = "Or call",
  phone,
  linkComponent: Link = "a",
  className,
  ...props
}: NotFoundProps) {
  const Heading = `h${headingLevel}` as const;
  const PlacesHeading = `h${headingLevel + 1}` as "h2" | "h3";

  return (
    <section
      {...props}
      className={cn(
        "flex min-h-[max(28rem,70svh)] flex-col justify-center bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-12 lg:grid-cols-12 xl:gap-x-8">
        <div
          className={cn(
            "min-w-0",
            places.length > 0 ? "lg:col-span-7" : "lg:col-span-9",
          )}
        >
          <Heading className="text-5xl leading-none font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-6xl xl:text-7xl">
            {title}
          </Heading>
          {description && (
            <p className="mt-4 max-w-[48ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-6 xl:text-xl">
              {description}
            </p>
          )}
          {search && (
            <form
              role="search"
              action={search.action}
              className="mt-8 flex max-w-lg gap-2"
            >
              <SearchField
                collapsible={false}
                name={search.name ?? "q"}
                label={search.label ?? "Search this site"}
                placeholder={search.placeholder ?? "Search"}
                required
                className="min-w-0 flex-1"
              />
              <Button type="submit" className="h-11 shrink-0">
                {search.buttonLabel ?? "Search"}
              </Button>
            </form>
          )}
          {phone && (
            <p className="mt-6 text-lg text-pretty wrap-anywhere xl:text-xl">
              {phoneText}{" "}
              <a
                href={phone.href}
                className="inline-flex min-h-11 items-center rounded-sm font-semibold whitespace-nowrap tabular-nums underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {phone.label}
              </a>
            </p>
          )}
        </div>
        {places.length > 0 && (
          <div className="min-w-0 self-end lg:col-span-4 lg:col-start-9">
            <PlacesHeading className="text-base font-medium text-muted-foreground">
              {placesTitle}
            </PlacesHeading>
            <ul className="mt-2 divide-y divide-border">
              {places.map(({ label, href, text }) => (
                <li key={href} className="py-1">
                  <Link
                    href={href}
                    className="group block rounded-md py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="text-xl font-semibold wrap-anywhere decoration-1 underline-offset-4 group-hover:underline xl:text-2xl">
                      {label}
                    </span>
                    {text && (
                      <span className="mt-1 block text-base text-pretty wrap-anywhere text-muted-foreground">
                        {text}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
