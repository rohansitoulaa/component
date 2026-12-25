"use client";

import {
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* The two widths are worked out up front. The picture and text take the open
   width from the start, so nothing inside reflows while a panel grows. */
const widths = {
  "--closed":
    "min(4rem, (100cqi - 14rem - (var(--count) - 1) * 0.5rem) / max(var(--count) - 1, 1))",
  "--open": "calc(100cqi - (var(--count) - 1) * (var(--closed) + 0.5rem))",
};

const pace =
  "duration-[calc(var(--duration)*2.5/var(--speed))] ease-(--ease) motion-reduce:transition-none";

export type AccordionCardsItem = {
  title: string;
  /** Shows while the panel is open. */
  text?: ReactNode;
  /** A picture, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
};

export interface AccordionCardsProps extends Omit<
  ComponentProps<"ul">,
  "children"
> {
  /** The panels. Three to six work best. */
  items: readonly AccordionCardsItem[];
  /** The level of the panel titles on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The open panel, from 0, when the parent keeps the state. */
  openIndex?: number;
  /** The panel that starts open, when the row keeps its own state. */
  defaultOpenIndex?: number;
  /** Called with the panel that opens. */
  onOpenChange?: (index: number) => void;
  /** Opens a panel on a press, or also when a mouse moves onto it. */
  openOn?: "press" | "hover";
  /** The height of the row, in pixels. Stacked, the open panel takes five eighths of it. */
  height?: number;
  /** How fast the panels move. 2 is twice as fast. */
  speed?: number;
}

export function AccordionCards({
  items,
  headingLevel = 3,
  openIndex,
  defaultOpenIndex = 0,
  onOpenChange,
  openOn = "press",
  height = 384,
  speed = 1,
  className,
  style,
  ...props
}: AccordionCardsProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const [ownIndex, setOwnIndex] = useState(defaultOpenIndex);
  // Stays on a panel when there are fewer than before.
  const current = Math.min(openIndex ?? ownIndex, items.length - 1);

  function open(index: number) {
    if (index === current) return;
    setOwnIndex(index);
    onOpenChange?.(index);
  }

  return (
    <div className="@container w-full min-w-0">
      <ul
        {...props}
        style={
          {
            ...widths,
            "--count": items.length,
            "--height": `${height}px`,
            "--speed": speed,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "flex h-[calc(var(--height)*0.625+(var(--count)-1)*4rem)] flex-col gap-2 @lg:h-(--height) @lg:flex-row",
          className,
        )}
      >
        {items.map(({ title, text, image }, index) => {
          const isOpen = index === current;
          return (
            <li
              key={index}
              onPointerEnter={(event) => {
                if (openOn === "hover" && event.pointerType === "mouse") {
                  open(index);
                }
              }}
              // The panels share out the space, so they fill the row at every
              // moment, however many are on the move.
              className={cn(
                "relative shrink-0 basis-14 transition-[flex-grow] @lg:basis-(--closed)",
                pace,
                isOpen ? "grow-1000" : "grow-0",
              )}
            >
              <div className="absolute inset-0 overflow-hidden rounded-2xl border border-border bg-muted shadow-base">
                <div className="absolute top-1/2 left-1/2 h-[calc(var(--height)*0.625)] w-full -translate-1/2 @lg:h-full @lg:w-(--open) [&_img]:size-full [&_img]:object-cover">
                  {image}
                </div>
              </div>
              <Heading className="contents">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${index}`}
                  onClick={() => open(index)}
                  className={cn(
                    "absolute inset-0 z-10 flex items-center rounded-2xl p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring @lg:items-end @lg:justify-center",
                    !isOpen && "cursor-pointer",
                  )}
                >
                  <span
                    className={cn(
                      "rounded-lg bg-card px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-card-foreground transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 @lg:rotate-180 @lg:px-1.5 @lg:py-3 @lg:[writing-mode:vertical-rl]",
                      isOpen && "opacity-0",
                    )}
                  >
                    {title}
                  </span>
                </button>
              </Heading>
              {/* After the button, so Tab goes from it to the links inside. */}
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl border border-transparent">
                {/* The text sits on a solid plate, so any picture works. */}
                <div
                  id={`${id}-${index}`}
                  className={cn(
                    "pointer-events-auto absolute bottom-2 left-2 flex max-h-[calc(100%-1rem)] w-[calc(100%-1rem)] flex-col gap-1 overflow-y-auto rounded-lg bg-card p-4 text-card-foreground transition-[opacity,visibility,translate] @lg:w-[calc(var(--open)-1rem-2px)] @lg:max-w-md",
                    pace,
                    "motion-reduce:transition-[opacity,visibility] motion-reduce:delay-0 motion-reduce:duration-150",
                    isOpen
                      ? "delay-[calc(var(--duration)/var(--speed))]"
                      : "invisible translate-y-3 opacity-0 duration-[calc(var(--duration)/var(--speed))]",
                  )}
                >
                  <span
                    aria-hidden
                    className="text-xl font-semibold text-balance wrap-anywhere"
                  >
                    {title}
                  </span>
                  {text && (
                    <div className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                      {text}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
