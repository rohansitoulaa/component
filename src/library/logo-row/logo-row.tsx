"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type LogoRowItem = {
  name: string;
  /** An `<svg>` or an `<img alt="">` of the name. Without one, the name is set as text. */
  logo?: ReactNode;
  href?: string;
};

export interface LogoRowProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** What these names have to do with you. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences beside the names. */
  description?: ReactNode;
  items: readonly LogoRowItem[];
  /** The names pass by slowly in one line, for a list that is too long to show. */
  moving?: boolean;
  /** How long each name takes to pass, in seconds. */
  pace?: number;
  stopLabel?: string;
  playLabel?: string;
  /** The page's own ground, or a quiet one. */
  tone?: "plain" | "muted";
}

/* It moves only where it can also be stopped, and never for people who asked
   for less motion. For them all names stand still in rows. */
const styles = `
@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  .logo-row-strip { overflow: hidden; container-type: inline-size; mask-image: linear-gradient(to right, transparent, #000 4rem, #000 calc(100% - 4rem), transparent); }
  .logo-row-track { display: flex; width: max-content; animation: logo-row-pass var(--time) linear infinite; }
  .logo-row-track:dir(rtl) { animation-name: logo-row-pass-rtl; }
  .logo-row-strip:focus-within .logo-row-track, .logo-row-strip[data-stopped] .logo-row-track { animation-play-state: paused; }
  .logo-row-names { display: flex; flex: none; justify-content: space-around; min-width: 100cqw; padding-inline-end: var(--space); column-gap: var(--space); }
  .logo-row-stop { display: inline-flex; }
  .logo-row-strip:has(:focus-visible) { mask-image: none; }
  .logo-row-strip:has(:focus-visible) .logo-row-track { animation: none; }
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .logo-row-strip:hover .logo-row-track { animation-play-state: paused; }
}
@keyframes logo-row-pass { to { transform: translateX(-50%); } }
@keyframes logo-row-pass-rtl { to { transform: translateX(50%); } }
`;

export function LogoRow({
  title,
  headingLevel = 2,
  description,
  items,
  moving = false,
  pace = 5,
  stopLabel = "Stop the names",
  playLabel = "Let the names move",
  tone = "plain",
  className,
  ...props
}: LogoRowProps) {
  const Heading = `h${headingLevel}` as const;
  const [stopped, setStopped] = useState(false);

  return (
    <section
      {...props}
      className={cn(
        "px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        tone === "muted" ? "bg-muted" : "bg-background",
        className,
      )}
    >
      {moving && (
        <style href="logo-row" precedence="component">
          {styles}
        </style>
      )}
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0">
            <Heading className="max-w-3xl text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
              {title}
            </Heading>
            {description && (
              <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-4 xl:text-xl">
                {description}
              </p>
            )}
          </div>
          {moving && (
            <button
              type="button"
              aria-label={stopped ? playLabel : stopLabel}
              onClick={() => setStopped(!stopped)}
              className={getButtonClass({
                variant: "outline",
                className:
                  "logo-row-stop hidden size-11 shrink-0 touch-manipulation px-0",
              })}
            >
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-5"
              >
                <path
                  d={
                    stopped
                      ? "M6.5 4.2v11.6a.7.7 0 0 0 1.1.6l8.5-5.8a.7.7 0 0 0 0-1.2L7.6 3.6a.7.7 0 0 0-1.1.6Z"
                      : "M6 4h2.5v12H6zM11.5 4H14v12h-2.5z"
                  }
                />
              </svg>
            </button>
          )}
        </div>
        <div
          data-stopped={stopped || undefined}
          onFocus={({ currentTarget, target }) => {
            if (moving && target.matches(":focus-visible")) {
              showName(currentTarget, target);
            }
          }}
          onBlur={({ currentTarget }) => {
            currentTarget.scrollLeft = 0;
          }}
          className={cn(
            "mt-8 [--space:3rem] md:mt-10 md:[--space:4rem] xl:mt-12 xl:[--space:5rem]",
            moving && "logo-row-strip",
          )}
        >
          <div
            style={{ "--time": `${items.length * pace}s` } as object}
            className={cn(moving && "logo-row-track")}
          >
            <Names items={items} moving={moving} />
            {moving && <Names items={items} moving isCopy />}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The names stand still while someone tabs through them, and the strip brings
    each one into view. A name wider than the strip shows its start. */
function showName(strip: HTMLElement, name: HTMLElement) {
  const [room, box] = [strip, name].map((each) => each.getBoundingClientRect());
  const spare = Math.max(room.width - box.width, 0) / 2;
  const isBackwards = getComputedStyle(strip).direction === "rtl";
  strip.scrollLeft += isBackwards
    ? box.right - room.right + spare
    : box.left - room.left - spare;
}

function Names({
  items,
  moving,
  isCopy = false,
}: {
  items: readonly LogoRowItem[];
  moving: boolean;
  /** The second set, which closes the gap behind the first. */
  isCopy?: boolean;
}) {
  return (
    <ul
      aria-hidden={isCopy || undefined}
      inert={isCopy}
      className={cn(
        "grid-cols-2 items-center gap-x-6 gap-y-4 md:grid-cols-3 md:gap-y-6 lg:grid-cols-4 xl:gap-x-8",
        moving && "logo-row-names",
        isCopy ? "logo-row-copy hidden" : "grid",
      )}
    >
      {items.map(({ name, logo, href }, index) => {
        const mark = logo ? (
          <>
            <span aria-hidden className="contents">
              {logo}
            </span>
            <span className="sr-only">{name}</span>
          </>
        ) : (
          name
        );
        const look =
          "relative flex min-h-12 items-center text-xl font-semibold text-foreground md:text-2xl xl:text-3xl [&_img]:h-8 [&_img]:w-auto [&_svg]:h-8 [&_svg]:w-auto";
        return (
          <li key={index} className="min-w-0 wrap-anywhere">
            {href ? (
              <a
                href={href}
                className={cn(
                  look,
                  "rounded-md decoration-2 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                )}
              >
                {mark}
              </a>
            ) : (
              <span className={look}>{mark}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
