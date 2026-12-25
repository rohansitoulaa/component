"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Keeps the padding of a box and cuts out its middle. */
const borderOnly =
  "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)";

/** Written to the lights alone, so nothing else on the card has work to do. */
function setLight(card: HTMLElement, values: Record<string, string>) {
  for (const light of card.querySelectorAll<HTMLElement>(
    ":scope > [data-light]",
  )) {
    for (const [name, value] of Object.entries(values)) {
      light.style.setProperty(name, value);
    }
  }
}

function moveLight(card: HTMLElement, clientX: number, clientY: number) {
  const box = card.getBoundingClientRect();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const x = still ? box.width / 2 : clientX - box.left;
  const y = still ? 0 : clientY - box.top;
  setLight(card, {
    "--light-x": `${x}px`,
    "--light-y": `${y}px`,
    opacity: "1",
  });
}

function hideLight(card: HTMLElement) {
  setLight(card, { opacity: "0" });
}

export interface SpotlightCardProps extends Omit<
  ComponentProps<"div">,
  "title" | "color"
> {
  /** The heading. */
  title?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The body. */
  children?: ReactNode;
  /** Buttons, links or details along the bottom. */
  footer?: ReactNode;
  /** Any CSS colour, for the light and the lit border. */
  color?: string;
  /** How far the light reaches, in pixels. */
  size?: number;
  /** Strength of the light on the surface, as a percentage. Above 20, check that the text stays readable. */
  strength?: number;
}

export function SpotlightCard({
  title,
  headingLevel = 3,
  children,
  footer,
  color = "var(--primary)",
  size = 280,
  strength = 16,
  className,
  style,
  onPointerDown,
  onPointerMove,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: SpotlightCardProps) {
  const Heading = `h${headingLevel}` as const;
  const light = (share: number, reach: number) =>
    `radial-gradient(circle ${reach}px at var(--light-x, 50%) var(--light-y, 0px), color-mix(in oklab, ${color} ${share}%, transparent), transparent)`;

  return (
    <div
      {...props}
      style={style}
      onPointerDown={(event) => {
        moveLight(event.currentTarget, event.clientX, event.clientY);
        onPointerDown?.(event);
      }}
      onPointerMove={(event) => {
        moveLight(event.currentTarget, event.clientX, event.clientY);
        onPointerMove?.(event);
      }}
      onPointerLeave={(event) => {
        hideLight(event.currentTarget);
        onPointerLeave?.(event);
      }}
      onFocus={(event) => {
        // The keyboard gets the light on whatever it reached.
        if (event.target.matches(":focus-visible")) {
          const box = event.target.getBoundingClientRect();
          moveLight(
            event.currentTarget,
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
        }
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          hideLight(event.currentTarget);
        }
        onBlur?.(event);
      }}
      className={cn(
        "@container relative isolate w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <span
        aria-hidden
        data-light
        style={{ backgroundImage: light(strength, size) }}
        className="opacity-0 pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-opacity duration-(--duration) ease-(--ease)"
      />
      <span
        aria-hidden
        data-light
        style={{
          backgroundImage: light(100, size * 0.8),
          mask: borderOnly,
        }}
        className="opacity-0 pointer-events-none absolute -inset-px rounded-[inherit] p-px transition-opacity duration-(--duration) ease-(--ease)"
      />
      <div className="flex h-full flex-col gap-3 p-6 @md:p-8">
        {title && (
          <Heading className="text-2xl font-semibold text-balance wrap-anywhere">
            {title}
          </Heading>
        )}
        {children && (
          <div className="text-base text-pretty wrap-anywhere text-muted-foreground">
            {children}
          </div>
        )}
        {footer && (
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
