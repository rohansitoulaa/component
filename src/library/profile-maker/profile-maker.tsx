"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { CopyButton } from "@/library/copy-button/copy-button";

export type ProfileMakerWork = {
  title: string;
  /** Such as the year or the size. */
  detail?: ReactNode;
  /** Where it leads. */
  href?: string;
  /** An `<img>` or `next/image`. It is cropped to 4:5. */
  image: ReactNode;
};

export interface ProfileMakerProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** Who it is. */
  name: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  /** A few lines about them, one string for each paragraph. */
  lines: readonly ReactNode[];
  /** An `<img>` or `next/image` of them, or of their hands at work. It is cropped to 4:5. */
  photo?: ReactNode;
  /** Where to write. */
  email?: string;
  /** Above the address, such as what to write about. */
  emailTitle?: ReactNode;
  /** On the button beside the address. */
  copyLabel?: string;
  /** Other places to find them. */
  links?: readonly { label: string; href: string }[];
  /** The heading above their work. */
  workTitle: ReactNode;
  /** Their work, best first. */
  work: readonly ProfileMakerWork[];
  /** How many show before the button. */
  showFirst?: number;
  /** On the button that shows the rest. */
  moreLabel?: (count: number) => string;
  /** The side of the person on a wide screen. */
  side?: "left" | "right";
  /** The person stays in sight while the work scrolls. */
  sticky?: boolean;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const linkClass =
  "rounded-sm underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150";

export function ProfileMaker({
  name,
  headingLevel = 1,
  lines,
  photo,
  email,
  emailTitle,
  copyLabel = "Copy",
  links = [],
  workTitle,
  work,
  showFirst = 6,
  moreLabel = (count) => `Show ${count} more`,
  side = "left",
  sticky = true,
  linkComponent: Link = "a",
  className,
  ...props
}: ProfileMakerProps) {
  const Heading = `h${headingLevel}` as const;
  const WorkHeading = `h${headingLevel + 1}` as "h2" | "h3";
  const ItemHeading = `h${headingLevel + 2}` as "h3" | "h4";
  const [showsAll, setShowsAll] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const shown = showsAll ? work : work.slice(0, showFirst);
  const rest = work.length - shown.length;

  function showRest() {
    flushSync(() => setShowsAll(true));
    // The button has gone, so the focus goes to the first new one.
    const next = grid.current?.children[showFirst] as HTMLElement | undefined;
    (next?.querySelector("a") ?? next)?.focus();
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-8 text-foreground md:px-8 md:py-12 xl:px-20 xl:py-16",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl gap-12 lg:gap-16",
          side === "left"
            ? "lg:grid-cols-[4fr_8fr]"
            : "lg:grid-cols-[8fr_4fr] lg:*:first:order-last",
        )}
      >
        <div
          className={cn(
            "min-w-0 md:max-lg:grid md:max-lg:grid-cols-[4fr_8fr] md:max-lg:gap-8 lg:self-start",
            // A short window can't hold it all, so there it scrolls along.
            sticky && "lg:[@media(min-height:54rem)]:sticky lg:top-8",
          )}
        >
          {photo && (
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-muted max-md:aspect-square lg:max-h-[24rem] lg:w-full [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
              {photo}
            </div>
          )}
          <div className={cn("min-w-0", photo && "max-md:mt-6 lg:mt-6")}>
            <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl">
              {name}
            </Heading>
            <div className="mt-4 grid max-w-prose gap-3 text-pretty wrap-anywhere">
              {lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
            {email && (
              <div className="mt-6">
                {emailTitle && <p className="font-semibold">{emailTitle}</p>}
                <div className="flex flex-wrap items-center gap-x-3">
                  <a
                    href={`mailto:${email}`}
                    className={cn(
                      linkClass,
                      "inline-block py-2.5 wrap-anywhere",
                    )}
                  >
                    {email}
                  </a>
                  <CopyButton
                    value={email}
                    variant="ghost"
                    size="sm"
                    className="max-md:h-11"
                  >
                    {copyLabel}
                  </CopyButton>
                </div>
              </div>
            )}
            {links.length > 0 && (
              <ul className="flex flex-wrap gap-x-6">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(linkClass, "inline-block py-2.5")}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {work.length > 0 && (
          <div className="min-w-0">
            <WorkHeading className="text-xl leading-7 font-semibold text-balance wrap-anywhere md:text-2xl">
              {workTitle}
            </WorkHeading>
            <ul
              ref={grid}
              className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-6 md:gap-x-6 md:gap-y-10 lg:max-xl:grid-cols-2 md:grid-cols-3"
            >
              {shown.map(({ title, detail, href, image }, index) => (
                <li
                  key={`${title} ${index}`}
                  tabIndex={href ? undefined : -1}
                  className="group relative min-w-0 outline-hidden"
                >
                  <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover [&_img]:transition-[scale] [&_img]:duration-500 [&_img]:ease-(--ease) motion-safe:[@media(hover:hover)]:group-has-[a:hover]:[&_img]:scale-[1.03]">
                    {image}
                  </div>
                  <ItemHeading className="mt-3 font-semibold wrap-anywhere">
                    {href ? (
                      <Link
                        href={href}
                        className="outline-hidden after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
                      >
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </ItemHeading>
                  {detail && (
                    <p className="text-sm wrap-anywhere text-muted-foreground">
                      {detail}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            {rest > 0 && (
              <Button
                variant="outline"
                size="lg"
                onClick={showRest}
                className="mt-10 max-md:w-full"
              >
                {moreLabel(rest)}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
