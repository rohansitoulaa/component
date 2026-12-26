"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How far a mouse moves before a press becomes a drag, in pixels. */
const dragStart = 5;
/** How fast it has to go to change the photo, in pixels a millisecond. */
const flick = 0.2;

/** Scroll positions count down from 0 in right-to-left pages. */
function getSide(element: HTMLElement) {
  return getComputedStyle(element).direction === "rtl" ? -1 : 1;
}

/** One photo. A plain picture icon takes its place when it doesn't load. */
function Photo({ children }: { children?: ReactNode }) {
  return (
    <div
      data-failed={children ? undefined : ""}
      ref={(box) => {
        // It may have failed before React was listening.
        const image = box?.querySelector("img");
        if (box && image?.complete && image.naturalWidth === 0) {
          box.dataset.failed = "";
        }
      }}
      onErrorCapture={(event) => {
        event.currentTarget.dataset.failed = "";
      }}
      onLoadCapture={(event) => {
        // The icon below loads too, being an svg.
        if (event.target instanceof HTMLImageElement) {
          delete event.currentTarget.dataset.failed;
        }
      }}
      className="group/photo relative size-full shrink-0 snap-start snap-always select-none [&_img]:pointer-events-none [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover data-failed:[&_img]:opacity-0"
    >
      {children}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute top-1/3 left-1/2 hidden size-10 -translate-1/2 text-muted-foreground group-data-failed/photo:block"
      >
        <path d="M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01" />
      </svg>
    </div>
  );
}

const shapes = {
  tall: "aspect-3/4",
  square: "aspect-square",
  wide: "aspect-4/3",
};

export interface StayCardProps extends Omit<
  ComponentProps<"article">,
  "children"
> {
  /** The name of the room or house. */
  name: string;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Where the name leads. */
  href?: string;
  /** Photos to swipe through, such as `<img>` elements. They are cropped to fit. */
  photos?: readonly ReactNode[];
  /** Names the photos for screen readers. */
  photosLabel?: string;
  /** The shape of the card. It grows when the text needs more room. */
  shape?: "tall" | "square" | "wide";
  /** The town or region. */
  place?: ReactNode;
  /** A short line, such as how many it sleeps. */
  details?: ReactNode;
  /** The price of one night, while nobody has picked nights. */
  price?: number;
  /** The words after the price. */
  priceUnit?: string;
  /** What these guests pay for these nights, with cleaning, tax and every other fee that nobody can refuse. It takes the place of `price`. The card never works it out. */
  total?: number;
  /** How many nights the total is for. */
  nights?: number;
  /** The words after the total. */
  formatNights?: (nights: number) => string;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language the price is written for. */
  locale?: string;
  /** Saved or not, when the parent keeps the state. */
  saved?: boolean;
  /** The starting state, when the card keeps its own. */
  defaultSaved?: boolean;
  /** Called with the new state. */
  onSavedChange?: (saved: boolean) => void;
  /** What the heart does. Screen readers hear the name after it. */
  saveLabel?: string;
}

export function StayCard({
  name,
  headingLevel = 3,
  href,
  photos = [],
  photosLabel = "Photos",
  shape = "tall",
  place,
  details,
  price,
  priceUnit = "a night",
  total,
  nights = 1,
  formatNights = (count) =>
    count === 1 ? "for one night" : `for ${count} nights`,
  currency = "USD",
  locale = "en",
  saved,
  defaultSaved = false,
  onSavedChange,
  saveLabel = "Save",
  className,
  ...props
}: StayCardProps) {
  const Heading = `h${headingLevel}` as const;
  const [ownSaved, setOwnSaved] = useState(defaultSaved);
  const on = saved ?? ownSaved;
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    /** Where the strip was when it began to follow. */
    from?: number;
    /** Where the mouse has been, for the speed. */
    trail: { x: number; time: number }[];
  } | null>(null);
  /** Where the arrows are heading, so quick presses add up. */
  const target = useRef<number | null>(null);
  const snapAgain = useRef<number>(undefined);
  const [index, setIndex] = useState(0);
  const several = photos.length > 1;
  const last = Math.max(photos.length - 1, 0);
  const current = Math.min(index, last);
  const amount = total ?? price;
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  useEffect(() => () => window.clearTimeout(snapAgain.current), []);

  // A strip that was hidden or changes width would land on another photo.
  const keepPhoto = useEffectEvent(() => {
    const element = strip.current;
    if (!element || element.clientWidth === 0 || drag.current) return;
    element.scrollLeft = current * element.clientWidth * getSide(element);
  });
  useEffect(() => {
    if (!strip.current) return;
    const observer = new ResizeObserver(() => keepPhoto());
    observer.observe(strip.current);
    return () => observer.disconnect();
  }, []);

  function goTo(next: number) {
    const element = strip.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = Math.min(Math.max(next, 0), last);
    element.scrollTo({
      left: target.current * element.clientWidth * getSide(element),
      behavior: still ? "auto" : "smooth",
    });
  }

  // Touch and trackpads scroll the strip by themselves. A mouse needs help.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    target.current = null;
    if (!several || event.pointerType !== "mouse" || event.button !== 0) return;
    const x = event.clientX;
    drag.current = { x, trail: [{ x, time: event.timeStamp }] };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const held = drag.current;
    if (!held) return;
    const element = event.currentTarget;
    const moved = held.x - event.clientX;
    held.trail.push({ x: event.clientX, time: event.timeStamp });
    if (held.from === undefined) {
      if (event.buttons === 0) {
        // Let go outside the strip, before it was a drag.
        drag.current = null;
        return;
      }
      if (Math.abs(moved) < dragStart) return;
      element.setPointerCapture(event.pointerId);
      element.style.scrollSnapType = "none";
      window.clearTimeout(snapAgain.current);
      held.from = element.scrollLeft;
    }
    element.scrollLeft = held.from + moved;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const { from, trail } = drag.current;
    drag.current = null;
    if (from === undefined) return;
    const element = event.currentTarget;
    const position = Math.abs(element.scrollLeft) / element.clientWidth;
    // Holding still before letting go leaves nothing recent, so no speed.
    const recent = trail.find(({ time }) => event.timeStamp - time < 100);
    const speed = recent
      ? ((recent.x - event.clientX) * getSide(element)) /
        Math.max(event.timeStamp - recent.time, 1)
      : 0;
    if (Math.abs(speed) < flick) goTo(Math.round(position));
    else goTo(speed > 0 ? Math.ceil(position) : Math.floor(position));
    // Snapping stops a smooth scroll, so it waits until that is over.
    snapAgain.current = window.setTimeout(() => {
      element.style.scrollSnapType = "";
    }, 600);
  }

  const arrow =
    "pointer-events-auto grid size-10 cursor-pointer touch-manipulation place-items-center rounded-full bg-card text-card-foreground opacity-0 shadow-base transition-[opacity,background-color,scale] duration-(--duration) ease-(--ease) group-hover/stay:opacity-100 hover:bg-accent hover:text-accent-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-95 aria-disabled:cursor-default aria-disabled:opacity-0! aria-disabled:focus-visible:opacity-60! motion-reduce:transition-[opacity,background-color] motion-reduce:duration-150 pointer-coarse:hidden";
  const chevron = {
    "aria-hidden": true,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "size-4 rtl:-scale-x-100",
  } as const;

  return (
    <article
      {...props}
      className={cn(
        // Clip and not hidden, which would stop the card growing with its text.
        "group/stay relative isolate grid w-full min-w-0 overflow-clip rounded-2xl border border-border bg-muted text-card-foreground shadow-base",
        shapes[shape],
        className,
      )}
    >
      <div
        ref={strip}
        role={several ? "group" : undefined}
        aria-label={several ? photosLabel : undefined}
        tabIndex={several ? 0 : undefined}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          // Without a width it is hidden, and there is nothing to work out.
          if (clientWidth === 0) return;
          setIndex(Math.round(Math.abs(scrollLeft) / clientWidth));
        }}
        onWheel={() => {
          target.current = null;
        }}
        onKeyDown={() => {
          target.current = null;
        }}
        // Keeps the browser from picking up the photo instead.
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          "absolute inset-0 -z-10 flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-[calc(var(--radius)*1.8-1px)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          several && "cursor-grab active:cursor-grabbing",
        )}
      >
        {photos.length > 0 ? (
          photos.map((photo, position) => <Photo key={position}>{photo}</Photo>)
        ) : (
          <Photo />
        )}
      </div>

      <div className="pointer-events-none flex min-w-0 flex-col justify-between gap-3 p-3">
        <div className="flex items-start justify-between gap-3">
          {several && (
            <p
              role="status"
              className="rounded-full bg-card px-3 py-1 text-sm font-medium tabular-nums"
            >
              <span className="sr-only">Photo </span>
              {current + 1} of {photos.length}
            </p>
          )}
          <button
            type="button"
            aria-pressed={on}
            aria-label={`${saveLabel} ${name}`}
            onClick={() => {
              setOwnSaved(!on);
              onSavedChange?.(!on);
            }}
            className="pointer-events-auto ms-auto grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full bg-card transition-[scale,background-color] duration-(--duration) ease-(--ease) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 motion-reduce:transition-[background-color] motion-reduce:duration-150"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              strokeWidth="1.75"
              strokeLinejoin="round"
              className="size-6 overflow-visible"
            >
              <path
                d="M12 20S4 15.4 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15.4 12 20 12 20z"
                fill="none"
                stroke="currentColor"
              />
              <path
                d="M12 20S4 15.4 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15.4 12 20 12 20z"
                className={cn(
                  "origin-center fill-primary stroke-primary transition-[scale,opacity] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
                  !on && "scale-60 opacity-0",
                )}
              />
            </svg>
          </button>
        </div>

        {several && (
          <div className="flex justify-between pointer-coarse:hidden">
            <button
              type="button"
              aria-label="Previous photo"
              aria-disabled={current === 0 || undefined}
              onClick={() => goTo((target.current ?? current) - 1)}
              className={arrow}
            >
              <svg {...chevron}>
                <path d="m10 3-5 5 5 5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next photo"
              aria-disabled={current === last || undefined}
              onClick={() => goTo((target.current ?? current) + 1)}
              className={arrow}
            >
              <svg {...chevron}>
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
          </div>
        )}

        <div className="pointer-events-auto flex flex-col gap-3 rounded-xl bg-card p-4">
          <div className="flex flex-col gap-0.5">
            <Heading className="text-lg font-semibold text-balance wrap-anywhere">
              {href ? (
                <a
                  href={href}
                  className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {name}
                </a>
              ) : (
                name
              )}
            </Heading>
            {place && <p className="text-sm wrap-anywhere">{place}</p>}
            {details && (
              <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                {details}
              </p>
            )}
          </div>
          {amount !== undefined && (
            <p className="text-sm">
              <span className="text-lg font-semibold tabular-nums">
                {money.format(amount)}
              </span>{" "}
              {total === undefined ? priceUnit : formatNights(nights)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
