"use client";

import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** The most days that show at once. The rest are a swipe or an arrow away. */
const daysInView = 5;
const timesInRow = 3;

export type BookingDay = {
  /** As YYYY-MM-DD. */
  date: string;
  /** The free times, as 24-hour HH:MM. None means the day is full. */
  times: readonly string[];
};

export interface BookingCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** What is being booked. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** A line under the title, such as how long it takes. */
  description?: ReactNode;
  /** The days to choose from, earliest first. */
  days: readonly BookingDay[];
  /** Called with the choice. Return a promise and the button waits for it. If it fails, the choice stays and `errorLabel` shows. */
  onBook?: (date: string, time: string) => void | Promise<void>;
  /** The button. */
  bookLabel?: string;
  /** The heading once it is booked. */
  bookedLabel?: string;
  /** The button that goes back to the times. Without it, the booking is final here. */
  changeLabel?: string;
  /** What shows when no day has a free time. */
  emptyLabel?: string;
  /** What shows when the promise fails. */
  errorLabel?: string;
  /** Names the days for screen readers. */
  dayLabel?: string;
  /** Names the times for screen readers. */
  timeLabel?: string;
  /** The language the days and times are written in. */
  locale?: string;
  /** 12-hour or 24-hour times. Without it, the language decides. */
  hourCycle?: "h12" | "h23";
  /** The address the form posts to. A server action can't be passed here. It gets `when`, such as 2027-01-28T09:30, so it also works before the scripts load or without them. Without `onBook` it always goes there. Without `action`, the button waits for the scripts. */
  action?: string;
  /** Where scripts are off and there is no `action`: how else to reach you, such as an address to write to. */
  noScript?: ReactNode;
}

const timeClass =
  "relative flex min-h-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-input px-1 text-center text-sm font-medium tabular-nums transition-[background-color,border-color] duration-(--duration) ease-(--ease) select-none not-has-checked:hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:duration-150";
const timeInput =
  "absolute inset-0 cursor-[inherit] appearance-none outline-none";

/** Until the scripts are here nothing can be picked, and nothing looks pressable. */
const waitClass =
  "min-w-0 disabled:pointer-events-none noscript:disabled:opacity-60";

const subscribeToNothing = () => () => {};

export function BookingCard({
  title,
  headingLevel = 3,
  description,
  days,
  onBook,
  bookLabel = "Book",
  bookedLabel = "You're booked",
  changeLabel,
  emptyLabel = "No free times right now.",
  errorLabel = "That time didn't go through. Try again or pick another.",
  dayLabel = "Day",
  timeLabel = "Time",
  locale = "en",
  hourCycle,
  action,
  noScript,
  className,
  ...props
}: BookingCardProps) {
  const Heading = `h${headingLevel}` as const;
  const [pickedDate, setPickedDate] = useState<string>();
  const [pickedTime, setPickedTime] = useState<string>();
  const [booked, setBooked] = useState<{ date: string; time: string }>();
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  /** Whether there are days past each end of what shows. */
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const busy = useRef(false);
  const strip = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const free = days.filter(({ times }) => times.length > 0);
  const day = free.find(({ date }) => date === pickedDate) ?? free[0];
  // Free times change while the card is open, so a pick has to be there still.
  const time = day?.times.find((option) => option === pickedTime);
  const position = days.findIndex(({ date }) => date === day?.date);
  /** Nothing can swap the times yet, so every day has its own. */
  const isPlain = Boolean(action) && !ready;
  const shown = Math.min(days.length, daysInView);
  const scrolls = days.length > daysInView;
  const rows = Math.ceil(
    Math.max(0, ...days.map(({ times }) => times.length)) / timesInRow,
  );

  const show = (value: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
      value,
    );
  const toDate = (date: string) => new Date(`${date}T00:00Z`);
  const showTime = (option: string) =>
    show(new Date(`2000-01-01T${option}Z`), {
      hour: "numeric",
      minute: "2-digit",
      hourCycle,
    });
  const showDay = (date: string) =>
    show(toDate(date), { weekday: "long", day: "numeric", month: "long" });

  // What was picked before the scripts came is in the form, but not here.
  const readForm = useEffectEvent(() => {
    if (!form.current) return;
    const early = new FormData(form.current);
    const [date, at] = String(early.get("when") ?? "").split("T");
    if (at) {
      setPickedDate(date);
      setPickedTime(at);
    }
    hadFocus.current =
      isPlain &&
      document.activeElement?.getAttribute("name") === "when" &&
      form.current.contains(document.activeElement);
  });
  useLayoutEffect(() => readForm(), []);

  // The list with every day is gone, and its focus goes to the same time.
  useLayoutEffect(() => {
    if (!ready || !hadFocus.current) return;
    hadFocus.current = false;
    form.current
      ?.querySelector<HTMLInputElement>("[name=when]:checked")
      ?.focus({ preventScroll: true });
  }, [ready]);

  async function book() {
    if (busy.current || !day || !time) return;
    busy.current = true;
    setFailed(false);
    const choice = { date: day.date, time };
    try {
      const answer = onBook?.(choice.date, choice.time);
      if (answer) {
        setWaiting(true);
        await answer;
      }
      setBooked(choice);
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setWaiting(false);
    }
  }

  // The focused control may have just gone, so focus moves to the other side.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (booked && form.current?.contains(focused)) {
      done.current?.focus({ preventScroll: true });
    } else if (!booked && done.current?.contains(focused)) {
      form.current
        ?.querySelector<HTMLInputElement>("input:checked")
        ?.focus({ preventScroll: true });
    }
  }, [booked]);

  function page(direction: 1 | -1) {
    const element = strip.current;
    if (!element) return;
    const side = getComputedStyle(element).direction === "rtl" ? -1 : 1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({
      left: direction * side * element.clientWidth,
      behavior: still ? "auto" : "smooth",
    });
  }

  const arrow =
    "grid size-11 cursor-pointer touch-manipulation place-items-center rounded-lg transition-[background-color,scale] duration-(--duration) ease-(--ease) not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-95 aria-disabled:cursor-default aria-disabled:opacity-35 motion-reduce:transition-[background-color] motion-reduce:duration-150";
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
  const face =
    "col-start-1 row-start-1 min-w-0 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150";

  return (
    <article
      {...props}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-base",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <Heading className="text-lg font-semibold text-balance wrap-anywhere">
          {title}
        </Heading>
        {description && (
          <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {!day && !booked ? (
        <p className="rounded-xl bg-muted p-4 text-sm text-pretty">
          {emptyLabel}
        </p>
      ) : (
        <div className="grid grow">
          <form
            ref={form}
            inert={booked !== undefined}
            method="post"
            action={action}
            // The browser asks for a time until this does.
            noValidate={ready}
            onSubmit={(event) => {
              // Nobody here takes it, so the browser sends it to `action`.
              if (action && !onBook && time) return;
              event.preventDefault();
              void book();
            }}
            className={cn(
              face,
              "group/form flex flex-col gap-4",
              booked && "opacity-0",
            )}
          >
            {isPlain ? (
              <div
                className="-m-1 flex h-(--room) flex-col gap-4 overflow-y-auto p-1 noscript:h-auto"
                // As tall as the days and times that take its place.
                style={
                  { "--room": `${rows * 3.25 + 8.25}rem` } as CSSProperties
                }
              >
                {free.map(({ date, times }) => (
                  <fieldset key={date} className="min-w-0">
                    <legend className="mb-2 text-sm font-medium">
                      {showDay(date)}
                    </legend>
                    <div className="grid grid-cols-3 gap-2">
                      {times.map((option) => (
                        <label key={option} className={timeClass}>
                          <input
                            type="radio"
                            name="when"
                            value={`${date}T${option}`}
                            required
                            className={timeInput}
                          />
                          {showTime(option)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            ) : (
              <>
                <fieldset disabled={!ready} className={waitClass}>
                  <legend className="sr-only">{dayLabel}</legend>
                  <div className="flex min-h-11 items-center justify-between">
                    <p aria-hidden className="text-sm font-medium">
                      {day &&
                        show(toDate(day.date), {
                          month: "long",
                          year: "numeric",
                        })}
                    </p>
                    {scrolls && (
                      <div className="-me-2 flex">
                        <button
                          type="button"
                          aria-label="Earlier days"
                          aria-disabled={atStart || undefined}
                          onClick={() => page(-1)}
                          className={arrow}
                        >
                          <svg {...chevron}>
                            <path d="m10 3-5 5 5 5" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          aria-label="Later days"
                          aria-disabled={atEnd || undefined}
                          onClick={() => page(1)}
                          className={arrow}
                        >
                          <svg {...chevron}>
                            <path d="m6 3 5 5-5 5" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    ref={strip}
                    onScroll={(event) => {
                      const { scrollLeft, scrollWidth, clientWidth } =
                        event.currentTarget;
                      const gone = Math.abs(scrollLeft);
                      setAtStart(gone < 2);
                      setAtEnd(gone > scrollWidth - clientWidth - 2);
                    }}
                    className="-mx-1 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain"
                  >
                    <div
                      className="group/days relative isolate grid auto-cols-(--day) grid-flow-col"
                      style={
                        {
                          "--day": `${100 / shown}%`,
                          "--at": position,
                        } as CSSProperties
                      }
                    >
                      {/* One plate slides to the chosen day. The arrow keys move it at once.
                      With reduced motion each day has its own, which fades. */}
                      <span
                        aria-hidden
                        className="absolute inset-y-0 start-0 -z-10 w-(--day) motion-reduce:hidden translate-x-[calc(var(--at)*100%)] p-1 transition-[translate] duration-[calc(var(--duration)*1.25)] ease-(--ease) group-has-focus-visible/days:transition-none rtl:translate-x-[calc(var(--at)*-100%)]"
                      >
                        <span className="block h-full rounded-lg bg-primary" />
                      </span>
                      {days.map(({ date, times }) => {
                        const full = times.length === 0;
                        const chosen = date === day?.date;
                        return (
                          <label
                            key={date}
                            className={cn(
                              "relative flex min-h-18 snap-start flex-col items-center justify-center rounded-lg text-sm transition-colors duration-(--duration) ease-(--ease) select-none has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring motion-reduce:duration-150",
                              full
                                ? "cursor-not-allowed text-muted-foreground"
                                : "cursor-pointer touch-manipulation",
                              "before:absolute before:inset-1 before:-z-10 before:rounded-lg before:bg-primary before:opacity-0 before:transition-opacity before:duration-150 motion-safe:before:hidden",
                              chosen &&
                                "text-primary-foreground before:opacity-100",
                            )}
                          >
                            <input
                              type="radio"
                              name="day"
                              value={date}
                              checked={chosen}
                              disabled={full}
                              onChange={() => {
                                setPickedDate(date);
                                setFailed(false);
                              }}
                              className="absolute inset-0 cursor-[inherit] appearance-none outline-none"
                            />
                            <span aria-hidden>
                              {show(toDate(date), { weekday: "short" })}
                            </span>
                            <span
                              aria-hidden
                              className={cn(
                                "text-lg font-semibold tabular-nums",
                                full && "font-normal line-through",
                              )}
                            >
                              {show(toDate(date), { day: "numeric" })}
                            </span>
                            <span className="sr-only">{showDay(date)}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </fieldset>

                <fieldset
                  disabled={!ready}
                  className={waitClass}
                  // Room for the fullest day, so nothing below moves.
                  style={{ minHeight: `${rows * 3.25 - 0.5}rem` }}
                >
                  <legend className="sr-only">{timeLabel}</legend>
                  <div
                    key={day?.date}
                    className="grid grid-cols-3 gap-2 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 starting:opacity-0"
                  >
                    {day?.times.map((option) => (
                      <label key={option} className={timeClass}>
                        <input
                          type="radio"
                          name="when"
                          value={`${day.date}T${option}`}
                          checked={option === time}
                          onChange={() => {
                            setPickedTime(option);
                            setFailed(false);
                          }}
                          className={timeInput}
                        />
                        {showTime(option)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            <div className="mt-auto flex flex-col gap-3">
              {failed && (
                <p
                  role="alert"
                  className="text-sm text-pretty text-destructive"
                >
                  {errorLabel}
                </p>
              )}
              <button
                type="submit"
                // Without an `action` a press would only reload the page. The wait
                // until the scripts are here is short, and it doesn't show.
                disabled={!ready && !action}
                aria-disabled={!time || waiting || undefined}
                aria-busy={waiting || undefined}
                className={cn(
                  "relative flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-lg bg-primary px-4 text-base font-semibold whitespace-nowrap text-primary-foreground transition-[background-color,opacity,scale] duration-(--duration) ease-(--ease) select-none not-aria-disabled:hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.98] aria-busy:cursor-progress aria-disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 motion-reduce:transition-[background-color,opacity] motion-reduce:duration-150",
                  // A time picked before the scripts came counts at once.
                  "group-has-[[name=when]:checked]/form:not-aria-busy:cursor-pointer! group-has-[[name=when]:checked]/form:opacity-100!",
                  action && "noscript:cursor-pointer! noscript:opacity-100!",
                )}
              >
                <span className={cn(waiting && "opacity-0")}>{bookLabel}</span>
                {waiting && (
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
                )}
              </button>
              {!action && noScript && (
                <noscript>
                  <div className="text-sm text-pretty wrap-anywhere">
                    {noScript}
                  </div>
                </noscript>
              )}
            </div>
          </form>

          {booked && (
            <div
              ref={done}
              tabIndex={-1}
              className={cn(
                face,
                "flex flex-col items-start justify-center gap-4 rounded-xl bg-muted p-5 outline-none starting:opacity-0",
              )}
            >
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-8 text-primary"
              >
                <path d="m3 8.5 3.5 3.5L13 4.5" />
              </svg>
              <div role="status" className="flex flex-col gap-1">
                <p className="text-xl font-semibold">{bookedLabel}</p>
                <p className="text-base text-pretty wrap-anywhere">
                  {showDay(booked.date)}, {showTime(booked.time)}
                </p>
              </div>
              {changeLabel && (
                <button
                  type="button"
                  onClick={() => setBooked(undefined)}
                  className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-semibold whitespace-nowrap text-card-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color] motion-reduce:duration-150"
                >
                  {changeLabel}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
