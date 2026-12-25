"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/*
 * Each half draws its surface with two layers: the border colour, and the card
 * colour one pixel further in. Both have the same row of holes cut from the
 * side where the halves meet, larger in the inner layer, so the line follows
 * the torn edge.
 */
const styles = `
[data-ticket] { container-type: inline-size; }
[data-ticket-half] {
  --corner: calc(var(--radius) * 1.8);
  position: relative;
  isolation: isolate;
  min-width: 0;
  filter: drop-shadow(0 1px 1px oklch(from var(--foreground) 0.2 0.02 h / 0.18));
}
[data-ticket-half]::before,
[data-ticket-half]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: var(--corners);
  mask: radial-gradient(circle at var(--at), #0000 var(--cut), #000 calc(var(--cut) + 0.5px))
    0 0 / var(--tile) round;
}
[data-ticket-half]::before { --cut: 4px; background: var(--border); }
[data-ticket-half]::after {
  --cut: 5px;
  background: var(--card);
  clip-path: inset(1px round var(--inner));
}
[data-ticket-half="main"] {
  --at: 50% 100%;
  --tile: 16px 100%;
  --corners: var(--corner) var(--corner) 0 0;
  --inner: calc(var(--corner) - 1px) calc(var(--corner) - 1px) 0 0;
}
[data-ticket-half="stub"] {
  --at: 50% 0;
  --tile: 16px 100%;
  --corners: 0 0 var(--corner) var(--corner);
  --inner: 0 0 calc(var(--corner) - 1px) calc(var(--corner) - 1px);
  transform-origin: 0 0;
  transition: rotate 300ms var(--ease), translate 300ms var(--ease);
}
/* It rips from one end first, then comes away. */
[data-booked] > [data-ticket-half="stub"] {
  rotate: 1.5deg;
  translate: 0 8px;
  transition: rotate 380ms var(--ease), translate 380ms var(--ease) 90ms;
}
@container (min-width: 34rem) {
  [data-ticket-half="main"] {
    --at: 100% 50%;
    --tile: 100% 16px;
    --corners: var(--corner) 0 0 var(--corner);
    --inner: calc(var(--corner) - 1px) 0 0 calc(var(--corner) - 1px);
  }
  [data-ticket-half="stub"] {
    --at: 0 50%;
    --tile: 100% 16px;
    --corners: 0 var(--corner) var(--corner) 0;
    --inner: 0 calc(var(--corner) - 1px) calc(var(--corner) - 1px) 0;
    transform-origin: 0 100%;
  }
  [data-booked] > [data-ticket-half="stub"] { rotate: 2.5deg; translate: 7px 0; }
  [data-ticket-half="main"]:dir(rtl) {
    --at: 0 50%;
    --corners: 0 var(--corner) var(--corner) 0;
    --inner: 0 calc(var(--corner) - 1px) calc(var(--corner) - 1px) 0;
  }
  [data-ticket-half="stub"]:dir(rtl) {
    --at: 100% 50%;
    --corners: var(--corner) 0 0 var(--corner);
    --inner: calc(var(--corner) - 1px) 0 0 calc(var(--corner) - 1px);
    transform-origin: 100% 100%;
  }
  [data-booked] > [data-ticket-half="stub"]:dir(rtl) { rotate: -2.5deg; translate: -7px 0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-ticket-half="stub"] { transition: none !important; }
}
`;

/** The parts of a time as written, whatever zone the reader is in. */
function readTime(text: string, locale: string) {
  const time = new Date(`${text.slice(0, 16)}Z`);
  if (isNaN(time.getTime())) return undefined;
  const show = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
      time,
    );
  return {
    day: show({ day: "numeric" }),
    month: show({ month: "short" }),
    rest: `${show({ weekday: "long" })}, ${show({ hour: "numeric", minute: "2-digit" })}`,
    full: show({ dateStyle: "long", timeStyle: "short" }),
  };
}

export interface EventCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** The name of the event. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** When it starts, in the venue's own time, such as 2027-02-13T19:30. */
  starts: string;
  /** Where it is. */
  venue?: ReactNode;
  /** A line about it. */
  description?: ReactNode;
  /** A photo, such as an `<img>`. It is cropped to fit. */
  photo?: ReactNode;
  /** The price of one ticket. 0 is free. */
  price: number;
  /** What shows in place of a price of 0. */
  freeLabel?: string;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language the date and price are written for. */
  locale?: string;
  /** Booked or not, when the parent keeps the state. */
  booked?: boolean;
  /** The starting state, when the card keeps its own. */
  defaultBooked?: boolean;
  /** Called with what was asked for. Return a promise and the stub waits for it. If it fails, the stub stays as it was. */
  onBookedChange?: (booked: boolean) => void | Promise<void>;
  /** Nothing left to book. */
  soldOut?: boolean;
  /** The seat or code on a booked stub. */
  code?: ReactNode;
  /** The button on the stub. */
  bookLabel?: string;
  /** The button on a booked stub. Without it, a booking can't be taken back here. */
  cancelLabel?: string;
  /** The words on a booked stub. */
  bookedLabel?: string;
  /** The words when nothing is left. */
  soldOutLabel?: string;
  /** What shows when the promise fails. */
  errorLabel?: string;
}

export function EventCard({
  title,
  headingLevel = 3,
  starts,
  venue,
  description,
  photo,
  price,
  freeLabel = "Free",
  currency = "USD",
  locale = "en",
  booked,
  defaultBooked = false,
  onBookedChange,
  soldOut = false,
  code,
  bookLabel = "Book a seat",
  cancelLabel,
  bookedLabel = "Booked",
  soldOutLabel = "Sold out",
  errorLabel = "That didn't go through. Try again.",
  className,
  ...props
}: EventCardProps) {
  const Heading = `h${headingLevel}` as const;
  const [ownBooked, setOwnBooked] = useState(defaultBooked);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const on = booked ?? ownBooked;
  const busy = useRef(false);
  /** The click that turned the stub over. */
  const swapped = useRef(false);
  const stub = useRef<HTMLDivElement>(null);
  const bookButton = useRef<HTMLButtonElement>(null);
  const bookedSide = useRef<HTMLDivElement>(null);
  const time = readTime(starts, locale);
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  async function change(next: boolean) {
    if (busy.current || (next && soldOut)) return;
    busy.current = true;
    swapped.current = true;
    setFailed(false);
    try {
      const answer = onBookedChange?.(next);
      if (answer) {
        setWaiting(true);
        await answer;
      }
      setOwnBooked(next);
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setWaiting(false);
    }
  }

  // The focused button may have just gone, so focus moves to the other side.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (!stub.current?.contains(focused) || !focused?.closest("[inert]")) {
      return;
    }
    const next = on
      ? (bookedSide.current?.querySelector("button") ?? bookedSide.current)
      : bookButton.current;
    next?.focus({ preventScroll: true });
  }, [on]);

  const side =
    "col-start-1 row-start-1 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 @min-[34rem]:flex-col @min-[34rem]:flex-nowrap @min-[34rem]:justify-center @min-[34rem]:text-center";

  return (
    <article
      {...props}
      data-ticket=""
      // The room beside the ticket is where the torn stub goes.
      className={cn("w-full min-w-0 text-card-foreground", className)}
    >
      <style href="event-card" precedence="component">
        {styles}
      </style>
      <div
        data-booked={on ? "" : undefined}
        className="flex h-full flex-col pb-4 @min-[34rem]:flex-row @min-[34rem]:pe-4 @min-[34rem]:pb-0"
      >
        <div
          data-ticket-half="main"
          className="flex grow flex-col p-px @min-[34rem]:flex-row"
        >
          {photo && (
            <div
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
              className="group/photo relative aspect-5/2 shrink-0 overflow-hidden rounded-t-[calc(var(--radius)*1.8-1px)] bg-muted @min-[34rem]:aspect-auto @min-[34rem]:w-2/5 @min-[34rem]:rounded-e-none @min-[34rem]:rounded-s-[calc(var(--radius)*1.8-1px)] [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover data-failed:[&_img]:opacity-0"
            >
              {photo}
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute top-1/2 left-1/2 hidden size-10 -translate-1/2 text-muted-foreground group-data-failed/photo:block"
              >
                <path d="M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01" />
              </svg>
            </div>
          )}
          <div className="flex min-w-0 grow gap-4 p-5 pb-6 @min-[34rem]:items-center @min-[34rem]:py-6 @min-[34rem]:pe-7">
            {time && (
              <p
                aria-hidden
                className="flex min-w-12 shrink-0 flex-col items-center"
              >
                <span className="text-4xl font-semibold tabular-nums">
                  {time.day}
                </span>
                <span className="text-base font-medium">{time.month}</span>
              </p>
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <Heading className="text-xl font-semibold text-balance wrap-anywhere">
                {title}
              </Heading>
              {time && (
                <p className="text-sm">
                  <time dateTime={starts}>
                    <span aria-hidden>{time.rest}</span>
                    <span className="sr-only">{time.full}</span>
                  </time>
                </p>
              )}
              {venue && <p className="text-sm wrap-anywhere">{venue}</p>}
              {description && (
                <p className="pt-1 text-sm text-pretty wrap-anywhere text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div
          ref={stub}
          data-ticket-half="stub"
          onClickCapture={(event) => {
            // The rest of a double click lands on what the first one brought.
            if (event.detail <= 1) swapped.current = false;
            else if (swapped.current) event.stopPropagation();
          }}
          className="grid shrink-0 p-5 pt-6 @min-[34rem]:w-44 @min-[34rem]:p-5 @min-[34rem]:ps-6"
        >
          <div inert={on} className={cn(side, on && "opacity-0")}>
            <p className="text-2xl font-semibold wrap-anywhere tabular-nums">
              {price === 0 ? freeLabel : money.format(price)}
            </p>
            <button
              ref={bookButton}
              type="button"
              aria-disabled={soldOut || waiting || undefined}
              aria-busy={waiting || undefined}
              onClick={() => change(true)}
              className="relative inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none not-aria-disabled:hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.98] aria-busy:cursor-progress aria-disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 motion-reduce:transition-[background-color] motion-reduce:duration-150"
            >
              <span className={cn(waiting && !on && "opacity-0")}>
                {soldOut ? soldOutLabel : bookLabel}
              </span>
              {waiting && !on && <Spinner />}
            </button>
          </div>
          <div
            ref={bookedSide}
            inert={!on}
            tabIndex={-1}
            className={cn(side, "outline-none", !on && "opacity-0")}
          >
            <p className="flex min-w-0 flex-col gap-0.5 @min-[34rem]:items-center">
              <span className="flex items-center gap-2 text-lg font-semibold">
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 shrink-0 text-primary"
                >
                  <path d="m3 8.5 3.5 3.5L13 4.5" />
                </svg>
                {bookedLabel}
              </span>
              {code && (
                <span className="text-sm wrap-anywhere text-muted-foreground tabular-nums">
                  {code}
                </span>
              )}
            </p>
            {cancelLabel && (
              <button
                type="button"
                aria-disabled={waiting || undefined}
                aria-busy={waiting || undefined}
                onClick={() => change(false)}
                className="relative inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.98] aria-busy:cursor-progress motion-reduce:transition-[background-color] motion-reduce:duration-150"
              >
                <span className={cn(waiting && on && "opacity-0")}>
                  {cancelLabel}
                </span>
                {waiting && on && <Spinner />}
              </button>
            )}
          </div>
          {failed && (
            <p
              role="alert"
              className="pt-3 text-sm text-pretty text-destructive @min-[34rem]:text-center"
            >
              {errorLabel}
            </p>
          )}
          <span role="status" className="sr-only">
            {on && bookedLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

function Spinner() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className="absolute size-5 animate-spin motion-reduce:animate-pulse"
    >
      <path
        d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
