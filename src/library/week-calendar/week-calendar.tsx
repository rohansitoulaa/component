"use client";

import {
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { Popover } from "@/library/popover/popover";
import { Select } from "@/library/select/select";
import { TimePicker } from "@/library/time-picker/time-picker";

const styles = `
@keyframes week-calendar-breathe { 50% { opacity: 0.5 } }
`;

export type CalendarBooking = {
  id: string;
  title: string;
  /**
   * In the business's own time, such as "2027-10-07T09:00", without a zone.
   * Only a day, such as "2027-10-07", is the whole day.
   */
  start: string;
  /** Of whole days, the last one. */
  end: string;
  person?: string;
  detail?: string;
  state?: "called-off" | "unconfirmed";
  /** Said in the details, so that nobody takes a machine for a colleague. */
  bookedBy?: "assistant";
  /** The page of this booking. Without one its details open here. */
  href?: string;
};

export type OpeningHours = {
  /** 1 is Monday, 7 is Sunday. A day that isn't there is closed. */
  day: number;
  from: string;
  /** Earlier than `from`, it is after midnight. "24:00" is midnight. */
  to: string;
};

const numbers: Record<number, string> = {
  2: "Two",
  3: "Three",
  4: "Four",
  5: "Five",
  6: "Six",
  7: "Seven",
  8: "Eight",
  9: "Nine",
};
const words = {
  before: "Before",
  today: "Today",
  after: "After",
  /** Between two days or two times. */
  to: "to",
  closed: "Closed",
  allDay: "all day",
  calledOff: "Called off",
  unconfirmed: "Waiting for a yes",
  byAssistant: "The assistant booked it",
  open: "Open",
  people: "Whose bookings",
  everyone: "Everyone",
  add: "Add a booking",
  addTime: "When",
  addDone: "Go on",
  loading: "Getting the week",
  more: (count: number) => `${count} more`,
  count: (count: number) =>
    count === 0
      ? "no bookings"
      : `${count} ${count === 1 ? "booking" : "bookings"}`,
  nothing: (day: string) => `Nothing on ${day}.`,
  /** In the place of an end that isn't there, or that is before the start. */
  noEnd: "end missing",
  /** Before the names of those that can't be put on a day. */
  unreadable: (count: number) =>
    count === 1
      ? "One booking has no time that can be read:"
      : `${numbers[count] ?? count} bookings have no time that can be read:`,
  /** What stands there instead of a time. */
  written: (text: string) => `It says “${text}”.`,
  noTime: "The time is empty.",
  noToday: "This calendar has no date for today, so it can’t show a week.",
};

export interface WeekCalendarProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** Stands over it. The dates of the week, if left out. */
  title?: ReactNode;
  /** The heading's level on the page. The days are one below it. */
  headingLevel?: 2 | 3 | 4;
  /** A day of the week that is shown, such as "2027-10-04". */
  week?: string;
  /** Called with the first day of the week that is wanted. */
  onWeekChange?: (week: string) => void;
  /** The day that is shown where there is room for one or three. */
  day?: string;
  /** Called with the day that is wanted. */
  onDayChange?: (day: string) => void;
  bookings: readonly CalendarBooking[];
  /** Goes under the details of a booking, such as buttons. */
  renderDetails?: (booking: CalendarBooking) => ReactNode;
  /** When it is open. More than one for a day leaves a break. */
  hours: readonly OpeningHours[];
  /** Holidays and the like. */
  closedDays?: readonly { date: string; reason?: string }[];
  /** What the clock says at the business, such as "2027-10-05T10:20", and not where the visitor is. */
  now: string;
  /** Adds a choice of whose bookings are shown. */
  people?: readonly string[];
  /** Adds a button to each day from today on. Called with "2027-10-07" and "09:00". */
  onAdd?: (day: string, time: string) => void;
  /** 1 is Monday, 7 is Sunday. */
  firstDay?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** The language of the days. */
  locale?: string;
  /** How a time is written. It gets "09:00". */
  formatTime?: (time: string) => string;
  /** Dims the week that is there. Without any bookings, grey blocks stand in. */
  loading?: boolean;
  /** Why the week isn't there, or how old it is. Then an empty day isn't called free. */
  error?: ReactNode;
  /** The words of the calendar itself, for another language. */
  labels?: Partial<typeof words>;
}

/** As high as an hour, and as the smallest booking. In pixels. */
const hourHeight = 56;
const least = 24;
/** So many minutes before and after the opening hours are still drawn. What is
    further off stands over or under its day, or one visit at two in the
    morning would make seven days 24 hours high. */
const margin = 60;
const dayMinutes = 24 * 60;

/** Days are counted from 1970 in UTC, where no day is shorter than another. */
const toDate = (day: number) =>
  new Date(day * 86_400_000).toISOString().slice(0, 10);
/** 1 is Monday. The first day of 1970 was a Thursday. */
const toWeekday = (day: number) => ((((day + 3) % 7) + 7) % 7) + 1;

/** Also "9:00". Nothing, if it isn't a time. */
function toMinutes(time: string) {
  const found = /^(\d{1,2}):(\d\d)$/.exec(String(time));
  const minutes = found ? Number(found[1]) * 60 + Number(found[2]) : NaN;
  return found && Number(found[2]) < 60 && minutes <= dayMinutes
    ? minutes
    : undefined;
}
const toTime = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60]
    .map((each) => String(each).padStart(2, "0"))
    .join(":");

type Moment = { day: number; minutes: number; isWhole: boolean };

/** Reads only what is written there. A zone would be another clock's time. A day or a time that doesn't exist is none, or it would be shown somewhere else. */
function read(text: string | null | undefined): Moment | undefined {
  const [, date, time] =
    /^(\d{4}-\d\d-\d\d)(?:[T ](\d{1,2}:\d\d)(?::[\d.]+)?(?:Z|[+-]\d\d:?\d\d)?)?$/.exec(
      String(text ?? "").trim(),
    ) ?? [];
  const day = Math.floor(Date.parse(`${date}T00:00Z`) / 86_400_000);
  if (Number.isNaN(day) || toDate(day) !== date) return;
  const minutes = time ? toMinutes(time) : 0;
  return minutes === undefined ? undefined : { day, minutes, isWhole: !time };
}

const warned = new Set<string>();
/** Once, while developing. */
function warn(message: string) {
  if (process.env.NODE_ENV === "production" || warned.has(message)) return;
  warned.add(message);
  console.warn(`WeekCalendar: ${message}`);
}

type Known = {
  booking: CalendarBooking;
  start: Moment;
  /** Minutes from the start of its first day. */
  from: number;
  to: number;
  isWhole: boolean;
  /** Drawn at its start and no longer than it has to be. */
  hasNoEnd: boolean;
};

/** Nothing, if nobody knows on which day it is. */
function know(booking: CalendarBooking): Known | undefined {
  const start = read(booking.start);
  const end = read(booking.end);
  if (!start) {
    warn(`"${booking.title}" has no start that can be read.`);
    return;
  }
  if (/(Z|[+-]\d\d:?\d\d)$/.test(booking.start.slice(10))) {
    warn(
      `"${booking.title}" has a time zone. Pass the time at the business, without one.`,
    );
  }
  const from = start.minutes;
  let to = start.isWhole
    ? ((end?.day ?? -1) - start.day + 1) * dayMinutes
    : ((end?.day ?? -1) - start.day) * dayMinutes + (end?.minutes ?? 0);
  const hasNoEnd = to <= from;
  if (hasNoEnd) {
    warn(`"${booking.title}" has no end, or one that isn't after its start.`);
    to = start.isWhole ? dayMinutes : Math.min(from + 30, dayMinutes);
  }
  return { booking, start, from, to, isWhole: start.isWhole, hasNoEnd };
}

/** A booking, or the part of it that is on one day. */
type Piece = Known & {
  top: number;
  bottom: number;
  isRest: boolean;
  /** It goes on where the drawn hours end, so both its times are written. */
  isCut?: boolean;
};

function getPieces(known: readonly Known[], day: number) {
  const whole: Known[] = [];
  const pieces: Piece[] = [];
  for (const each of known) {
    const offset = (day - each.start.day) * dayMinutes;
    const top = Math.max(each.from - offset, 0);
    const bottom = Math.min(each.to - offset, dayMinutes);
    if (bottom <= top) continue;
    if (each.isWhole || bottom - top === dayMinutes) whole.push(each);
    else pieces.push({ ...each, top, bottom, isRest: each.from < offset });
  }
  pieces.sort((a, b) => a.top - b.top || b.bottom - a.bottom);
  return { whole, pieces };
}

/** How low it reaches on the screen: the shortest are higher than their time. */
const getFoot = ({ top, bottom }: Piece) =>
  Math.max(bottom, top + (least / hourHeight) * 60);

/** Those that overlap, each with its place from the side. */
type Group = { pieces: { piece: Piece; lane: number }[]; lanes: number };

/** The longest of those that begin together comes first. */
function getGroups(pieces: readonly Piece[]) {
  const groups: Group[] = [];
  /** Where each lane is free again. */
  let ends: number[] = [];
  for (const piece of pieces) {
    if (ends.every((end) => end <= piece.top)) {
      ends = [];
      groups.push({ pieces: [], lanes: 0 });
    }
    const free = ends.findIndex((end) => end <= piece.top);
    const lane = free === -1 ? ends.length : free;
    ends[lane] = getFoot(piece);
    const group = groups[groups.length - 1];
    group.pieces.push({ piece, lane });
    group.lanes = ends.length;
  }
  return groups;
}

/** From the first beginning to the last end. */
const getSpan = (some: readonly { from: number; to: number }[]) => [
  Math.min(...some.map(({ from }) => from)),
  Math.max(...some.map(({ to }) => to)),
];

/** When it is closed, in minutes, between two times. */
function getClosed(
  open: readonly { from: number; to: number }[],
  from: number,
  to: number,
) {
  const closed: { from: number; to: number }[] = [];
  let at = from;
  for (const each of open.toSorted((a, b) => a.from - b.from)) {
    if (each.from > at) closed.push({ from: at, to: Math.min(each.from, to) });
    at = Math.max(at, each.to);
  }
  if (at < to) closed.push({ from: at, to });
  return closed;
}

export function WeekCalendar({
  title,
  headingLevel = 2,
  week: givenWeek,
  onWeekChange,
  day: givenDay,
  onDayChange,
  bookings,
  renderDetails,
  hours,
  closedDays = [],
  now,
  people,
  onAdd,
  firstDay = 1,
  locale = "en-GB",
  formatTime = (time) => time.replace(/^0/, ""),
  loading = false,
  error,
  labels,
  className,
  ...props
}: WeekCalendarProps) {
  const Heading = `h${headingLevel}` as const;
  const Day = `h${headingLevel + 1}` as "h3" | "h4" | "h5";
  const text = { ...words, ...labels };
  const id = useId();
  /** Only a chosen one. Otherwise it goes on with the clock. */
  const [ownWeek, setOwnWeek] = useState<number>();
  const [ownDay, setOwnDay] = useState(givenDay);
  const [wantedPerson, setPerson] = useState<string | null>(null);

  const hasChoice = people !== undefined && people.length > 1;
  // Nobody is left out by a choice that can't be seen or taken back.
  const person =
    hasChoice && wantedPerson !== null && people.includes(wantedPerson)
      ? wantedPerson
      : null;
  const known: Known[] = [];
  const unreadable: CalendarBooking[] = [];
  for (const booking of bookings) {
    if (person !== null && booking.person !== person) continue;
    const each = know(booking);
    if (each) known.push(each);
    else unreadable.push(booking);
  }

  /** What isn't there matches no day. */
  const present = read(now) ?? { day: NaN, minutes: NaN };
  const isDated = !Number.isNaN(present.day);
  if (!isDated) warn(`now can't be read: "${now}"`);
  const wantedWeek = givenWeek === undefined ? undefined : read(givenWeek)?.day;
  if (givenWeek !== undefined && wantedWeek === undefined)
    warn(`week can't be read: "${givenWeek}"`);
  const someDay =
    wantedWeek ??
    ownWeek ??
    (isDated
      ? present.day
      : known.length > 0
        ? Math.min(...known.map(({ start }) => start.day))
        : undefined);
  const getFirst = (day: number) => day - ((toWeekday(day) - firstDay + 7) % 7);
  const first = getFirst(someDay ?? 0);
  const days = Array.from({ length: 7 }, (_, index) => first + index);

  const reasons = new Map(
    closedDays.map(({ date, reason }) => {
      const day = read(date)?.day;
      if (day === undefined) warn(`a closed day can't be read: "${date}"`);
      return [day, reason];
    }),
  );
  const isReadable = ({ from, to }: OpeningHours) =>
    toMinutes(from) !== undefined && toMinutes(to) !== undefined;
  /** It would be wrong to call it closed. */
  const isVague = (day: number) =>
    !reasons.has(day) &&
    hours.some((each) => each.day === toWeekday(day) && !isReadable(each));
  const readable = hours.filter(isReadable).map(({ day, from, to }) => ({
    day,
    from: toMinutes(from)!,
    to: toMinutes(to)!,
  }));
  if (readable.length < hours.length)
    warn("some opening hours can't be read. Write them as 09:00.");
  /** With what is left of the night before. */
  const getOpen = (day: number) =>
    [day - 1, day].flatMap((each) => {
      if (reasons.has(each)) return [];
      return readable
        .filter((some) => some.day === toWeekday(each))
        .flatMap(({ from, to: end }) => {
          const to = end <= from ? end + dayMinutes : end;
          const offset = (day - each) * dayMinutes;
          const open = {
            from: Math.max(from - offset, 0),
            to: Math.min(to - offset, dayMinutes),
          };
          return open.to > open.from ? [open] : [];
        });
    });

  const found = days.map((day) => ({
    day,
    ...getPieces(known, day),
    open: getOpen(day),
  }));
  const [opens, closes] = getSpan(
    [
      found.flatMap(({ open }) => open),
      readable.map((each) => ({ ...each, to: Math.max(each.to, each.from) })),
      found.flatMap(({ pieces }) =>
        pieces.map((piece) => ({ from: piece.top, to: getFoot(piece) })),
      ),
      [{ from: 540, to: 1020 }],
    ].find((some) => some.length > 0)!,
  );
  const isNear = (piece: Piece) =>
    (piece.top < closes && piece.bottom > opens) ||
    (piece.top >= opens - margin && piece.bottom <= closes + margin);
  /** The opening hours, and a little more only when something lies there. */
  const [begins, ends] = getSpan([
    { from: opens, to: closes },
    ...found.flatMap(({ pieces }) =>
      pieces.filter(isNear).map((piece) => ({
        from: Math.max(piece.top, opens - margin),
        to: Math.min(getFoot(piece), closes + margin),
      })),
    ),
  ]);
  const from = Math.max(Math.floor(begins / 60) * 60, 0);
  const to = Math.min(Math.ceil(ends / 60) * 60, dayMinutes);

  const columns = found.map(({ day, whole, pieces, open }) => {
    const count = [...whole, ...pieces].filter(
      ({ booking }) => booking.state !== "called-off",
    ).length;
    return {
      day,
      whole,
      open,
      count,
      isEmpty: whole.length + pieces.length === 0,
      early: pieces.filter((each) => !isNear(each) && each.top < opens),
      late: pieces.filter((each) => !isNear(each) && each.top >= opens),
      pieces: pieces.filter(isNear).map((each) => ({
        ...each,
        top: Math.max(each.top, from),
        bottom: Math.min(each.bottom, to),
        isCut: each.top < from || each.bottom > to,
      })),
    };
  });

  const toY = (minutes: number) => ((minutes - from) / 60) * hourHeight;
  const hoursShown = Array.from(
    { length: (to - from) / 60 },
    (_, index) => from + index * 60,
  );

  const wanted = days.indexOf(read(givenDay ?? ownDay)?.day ?? NaN);
  const chosen = [
    wanted,
    days.indexOf(present.day),
    columns.findIndex(({ open }) => open.length > 0),
    0,
  ].find((index) => index !== -1)!;
  const firstOfThree = Math.min(Math.max(chosen - 1, 0), 4);
  const isSlim = columns.map(
    ({ day, open, isEmpty }) => open.length === 0 && isEmpty && !isVague(day),
  );
  const getColumns = (some: boolean[]) =>
    some
      .map((slim) => (slim && !some.every(Boolean) ? "3rem" : "minmax(0,1fr)"))
      .join(" ");

  const write = (day: number, options: Intl.DateTimeFormatOptions) =>
    new Date(day * 86_400_000).toLocaleDateString(locale, {
      ...options,
      timeZone: "UTC",
    });
  const writeWeekday = (day: number, weekday: "short" | "long") =>
    write(day, { weekday });
  const writeDay = (day: number) =>
    `${writeWeekday(day, "long")} ${write(day, { day: "numeric", month: "long" })}`;
  const writeWeek = () => {
    const [start, end] = [days[0], days[6]].map(toDate);
    const thisYear = toDate(isDated ? present.day : first).slice(0, 4);
    const dayFirst = /^\d/.test(write(0, { day: "numeric", month: "long" }));
    const isOneMonth = dayFirst && start.slice(0, 7) === end.slice(0, 7);
    const isOneYear = start.slice(0, 4) === end.slice(0, 4);
    const getYear = (date: string) =>
      date.slice(0, 4) === thisYear ? undefined : ("numeric" as const);
    return `${write(days[0], {
      day: "numeric",
      month: isOneMonth ? undefined : "long",
      year: isOneYear ? undefined : getYear(start),
    })} ${text.to} ${write(days[6], {
      day: "numeric",
      month: "long",
      year: getYear(end),
    })}`;
  };

  /** "9:00 to 11:00", with the days when there are two of them. */
  const writeTimes = ({ start, from, to, isWhole, hasNoEnd }: Known) => {
    if (hasNoEnd)
      return `${isWhole ? text.allDay : formatTime(toTime(from))}, ${text.noEnd}`;
    const last = start.day + Math.ceil(to / dayMinutes) - 1;
    if (isWhole) {
      return last === start.day
        ? text.allDay
        : `${text.allDay}, ${writeDay(start.day)} ${text.to} ${writeDay(last)}`;
    }
    const end = start.day + Math.floor(to / dayMinutes);
    const [starts, ends] = [from, to % dayMinutes].map((each) =>
      formatTime(toTime(each)),
    );
    if (end === start.day) return `${starts} ${text.to} ${ends}`;
    return `${writeDay(start.day)}, ${starts} ${text.to} ${writeDay(end)}, ${ends}`;
  };
  const getState = ({ state }: CalendarBooking) =>
    state === "called-off"
      ? text.calledOff
      : state === "unconfirmed"
        ? text.unconfirmed
        : undefined;
  const say = (known: Known) =>
    [
      known.booking.title,
      writeTimes(known),
      known.booking.person,
      getState(known.booking),
      known.booking.detail,
    ]
      .filter(Boolean)
      .join(", ");
  /** Without an end not before its day is. */
  const isOver = ({ start, to, hasNoEnd }: Known) =>
    (start.day - present.day) * dayMinutes + (hasNoEnd ? dayMinutes : to) <=
    present.minutes;

  /** Today goes on with the clock, any other day stays. */
  function showDay(day: number, week = first) {
    setOwnDay(day === present.day ? undefined : toDate(day));
    setOwnWeek(day === present.day ? undefined : week);
    onDayChange?.(toDate(day));
  }
  function showWeek(week: number, day: number) {
    onWeekChange?.(toDate(week));
    showDay(day, week);
  }

  /** What stands where a time should be. */
  const renderWritten = (some: unknown) => (
    <p className="wrap-anywhere">
      {String(some ?? "") ? text.written(String(some)) : text.noTime}
    </p>
  );
  const renderFacts = (booking: CalendarBooking, isTitled = false) => {
    const known = know(booking);
    const state = getState(booking);
    return (
      <>
        {isTitled && (
          <p
            className={cn(
              "font-semibold",
              booking.state === "called-off" && "line-through",
            )}
          >
            {booking.title}
          </p>
        )}
        <div className="text-sm/6">
          <p className="tabular-nums">
            {[known && writeTimes(known), booking.person]
              .filter(Boolean)
              .join(", ")}
          </p>
          {!known
            ? renderWritten(booking.start)
            : known.hasNoEnd && booking.end && renderWritten(booking.end)}
          {state && <p>{state}</p>}
          {booking.detail && <p>{booking.detail}</p>}
          {booking.bookedBy === "assistant" && (
            <p className="text-muted-foreground">{text.byAssistant}</p>
          )}
        </div>
        {(renderDetails || (isTitled && booking.href)) && (
          <div className="mt-3 empty:hidden">
            {isTitled && booking.href && (
              <a
                href={booking.href}
                className="rounded-sm text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {text.open}
                <span className="sr-only"> {booking.title}</span>
              </a>
            )}
            {renderDetails?.(booking)}
          </div>
        )}
      </>
    );
  };

  /** A booking on the calendar: a link, or a button that opens its details. */
  const renderBooking = (
    known: Known,
    look: Partial<Pick<Piece, "isRest" | "isCut">> & {
      lines: number;
      isSmall: boolean;
      /** Over or under its day: the time first, and as high as it needs. */
      isOutside?: boolean;
    },
  ) => {
    const { booking } = known;
    const state = getState(booking);
    const isOff = booking.state === "called-off";
    const { lines, isSmall, isRest, isCut, isOutside } = look;
    const times = known.isWhole
      ? undefined
      : isRest
        ? `${text.to} ${formatTime(toTime(known.to % dayMinutes))}`
        : isCut
          ? `${formatTime(toTime(known.from))} ${text.to} ${formatTime(toTime(known.to % dayMinutes))}`
          : formatTime(toTime(known.from));
    const time = [times, booking.person].filter(Boolean).join(" ");
    const facts = [
      known.hasNoEnd && text.noEnd,
      state,
      booking.detail,
      booking.bookedBy === "assistant" && text.byAssistant,
    ].filter(Boolean);
    const said = (
      <span data-said="" className="sr-only">
        {say(known)}
      </span>
    );
    const content = isOutside ? (
      <>
        {said}
        <span aria-hidden className="text-xs/4 wrap-anywhere">
          <span className="tabular-nums">{times}</span>{" "}
          <span className={cn("font-semibold", isOff && "line-through")}>
            {booking.title}
          </span>
          {known.hasNoEnd && <span className="block">{text.noEnd}</span>}
          {state && <span className="block">{state}</span>}
        </span>
      </>
    ) : (
      <>
        {said}
        {/* It ends after a whole line, so nobody's name is cut in half. A
            sentence that has no room for all of it goes out of sight beside
            the others: "The assistant" alone would be a colleague. */}
        <span
          aria-hidden
          style={{ height: lines * (isSmall ? 16 : 20) }}
          className={cn(
            "flex w-full flex-wrap overflow-hidden wrap-break-word",
            isSmall ? "text-xs/4" : "text-sm/5",
            lines === 1 ? "gap-x-1.5" : "flex-col gap-x-4",
          )}
        >
          <span
            className={
              lines === 1
                ? "contents"
                : "block max-h-full w-full overflow-hidden"
            }
          >
            <span
              className={cn(
                "font-semibold",
                isOff && "line-through",
                lines === 1 ? "max-w-full truncate" : "line-clamp-(--lines)",
              )}
              style={{ "--lines": lines } as CSSProperties}
            >
              {booking.title}
            </span>
            {!isOff && time && (
              <span className="block tabular-nums">{time}</span>
            )}
          </span>
          {facts.map((fact, index) => (
            <span key={index} className={cn(lines > 1 && "w-full")}>
              {fact}
            </span>
          ))}
        </span>
      </>
    );
    const box = cn(
      "flex size-full cursor-pointer touch-manipulation flex-col justify-start overflow-hidden rounded-md border border-input bg-card py-0.5 text-start text-card-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-expanded:bg-accent aria-expanded:text-accent-foreground motion-reduce:duration-150",
      isSmall ? "px-1" : "px-1.5",
      isOutside && "min-h-6.5 justify-center pointer-coarse:min-h-11",
      isOff && "border-dashed bg-background",
      (isOff || isOver(known)) && "text-muted-foreground",
    );
    if (booking.href) {
      return (
        <a href={booking.href} className={box}>
          {content}
        </a>
      );
    }
    return (
      <Popover
        trigger={<button className={box}>{content}</button>}
        title={
          <span className={cn(isOff && "line-through")}>{booking.title}</span>
        }
        side="right"
        align="start"
        className="w-72"
      >
        {renderFacts(booking)}
      </Popover>
    );
  };

  /** Side by side, and what has no room as one button at the end. */
  const renderGroup = (
    { pieces, lanes: all }: Group,
    most: number,
    className?: string,
  ) => {
    const lanes = Math.min(all, most);
    const rest = pieces
      .filter(({ lane }) => lane >= lanes)
      .map(({ piece }) => piece);
    const room = rest.length > 0 ? `(100% - ${restWidth}px)` : "100%";
    const top = rest[0]?.top;
    const foot = Math.max(top + restLeast, ...rest.map(getFoot));
    return [
      ...pieces
        .filter(({ lane }) => lane < lanes)
        .map(({ piece, lane }) => {
          const height = Math.max(toY(piece.bottom) - toY(piece.top), least);
          return (
            <li
              key={`${most} ${piece.booking.id}`}
              style={{
                top: toY(piece.top),
                height,
                insetInlineStart: `calc(${room} * ${lane / lanes})`,
                width: `calc(${room} / ${lanes})`,
              }}
              className={cn("absolute p-px", className)}
            >
              {renderBooking(piece, {
                ...getLook(piece, height, lanes),
                isRest: piece.isRest,
                isCut: piece.isCut,
              })}
            </li>
          );
        }),
      rest.length > 0 && (
        <li
          key={`${most} rest ${rest[0].booking.id}`}
          style={{
            top: toY(top),
            height: toY(foot) - toY(top),
            width: restWidth,
          }}
          className={cn("absolute end-0 p-px", className)}
        >
          <Popover
            trigger={
              <button className="grid size-full cursor-pointer touch-manipulation place-items-center rounded-md border border-input bg-secondary text-xs/4 font-medium whitespace-nowrap text-secondary-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-expanded:bg-accent aria-expanded:text-accent-foreground motion-reduce:duration-150">
                <span className="[text-orientation:sideways] [writing-mode:vertical-rl]">
                  {text.more(rest.length)}
                </span>
              </button>
            }
            title={text.more(rest.length)}
            side="right"
            align="start"
            className="w-72"
          >
            <ul className="flex flex-col gap-3">
              {rest.map((piece) => (
                <li
                  key={piece.booking.id}
                  className="border-t border-border pt-3"
                >
                  {renderFacts(piece.booking, true)}
                </li>
              ))}
            </ul>
          </Popover>
        </li>
      ),
    ];
  };

  /** What is too early or too late for the hours that are drawn. */
  const renderOutside = (pieces: readonly Piece[]) => (
    <ol className="flex flex-col">
      {pieces.map((piece) => (
        <li key={piece.booking.id} className="p-px">
          {renderBooking(piece, {
            lines: 1,
            isSmall: false,
            isRest: piece.isRest,
            isOutside: true,
          })}
        </li>
      ))}
    </ol>
  );

  const isUnknown = Boolean(error) || loading;
  const isWaiting = loading && columns.every((each) => each.count === 0);
  const hasWhole = columns.some(({ whole }) => whole.length > 0);

  if (someDay === undefined) {
    return (
      <section
        {...props}
        aria-labelledby={`${id}-title`}
        aria-busy={loading || undefined}
        className={cn("bg-background px-4 py-6 text-foreground", className)}
      >
        <Heading id={`${id}-title`} className="text-xl leading-7 font-semibold">
          {title ?? (loading ? text.loading : text.noToday)}
        </Heading>
        {error ? (
          <div role="alert" className="mt-3 text-sm/6">
            {error}
          </div>
        ) : (
          title && !loading && <p className="mt-3 text-sm/6">{text.noToday}</p>
        )}
      </section>
    );
  }

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      aria-busy={loading || undefined}
      className={cn(
        "@container min-w-0 bg-background text-foreground",
        className,
      )}
    >
      <style href="week-calendar" precedence="component">
        {styles}
      </style>
      <div className="px-4 py-6 md:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Heading
            id={`${id}-title`}
            aria-live="polite"
            className="me-auto text-xl leading-7 font-semibold text-balance wrap-anywhere"
          >
            {title ?? writeWeek()}
            {title && (
              <span className="block text-sm/6 font-normal text-muted-foreground">
                {writeWeek()}
              </span>
            )}
          </Heading>
          <div className="flex flex-wrap gap-2 noscript:hidden">
            {hasChoice && (
              <Select
                aria-label={text.people}
                className="w-36"
                options={[
                  { value: everyone, label: text.everyone },
                  ...people.map((each) => ({ value: each, label: each })),
                ]}
                value={person ?? everyone}
                onValueChange={(value) =>
                  setPerson(value === everyone ? null : value)
                }
              />
            )}
            {(
              [
                [text.before, first - 7, days[chosen] - 7],
                [text.today, getFirst(present.day), present.day],
                [text.after, first + 7, days[chosen] + 7],
              ] as const
            ).map(
              ([label, week, day]) =>
                !Number.isNaN(day) && (
                  <Button
                    key={label}
                    variant="outline"
                    onClick={() => showWeek(week, day)}
                    className="px-3 pointer-coarse:h-11"
                  >
                    {label}
                  </Button>
                ),
            )}
          </div>
        </div>
        <span role="status" className="sr-only">
          {loading && text.loading}
        </span>
        {error && (
          <div role="alert" className="mt-3 text-sm/6 text-pretty">
            {error}
          </div>
        )}
        {unreadable.length > 0 && !isWaiting && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm/6">
            <p>{text.unreadable(unreadable.length)}</p>
            {unreadable.slice(0, mostNames).map((booking) => (
              <Popover
                key={booking.id}
                trigger={
                  <button className={cn(nameButton, "wrap-anywhere")}>
                    <span
                      className={cn(
                        "line-clamp-2",
                        booking.state === "called-off" && "line-through",
                      )}
                    >
                      {booking.title}
                    </span>
                  </button>
                }
                title={booking.title}
                align="start"
                className="w-72"
              >
                {renderFacts(booking)}
              </Popover>
            ))}
            {unreadable.length > mostNames && (
              <Popover
                trigger={
                  <button className={nameButton}>
                    {text.more(unreadable.length - mostNames)}
                  </button>
                }
                title={text.more(unreadable.length - mostNames)}
                align="start"
                className="w-72"
              >
                <ul className="flex flex-col gap-3">
                  {unreadable.slice(mostNames).map((booking) => (
                    <li
                      key={booking.id}
                      className="border-t border-border pt-3 wrap-anywhere"
                    >
                      {renderFacts(booking, true)}
                    </li>
                  ))}
                </ul>
              </Popover>
            )}
          </div>
        )}
        <div className="mt-4 grid grid-cols-7 gap-1 @min-[63rem]:hidden noscript:hidden">
          {columns.map(({ day, open, count }, index) => (
            <button
              key={day}
              type="button"
              aria-pressed={index === chosen}
              onClick={() => showDay(day)}
              className={cn(
                "flex min-h-14 cursor-pointer touch-manipulation flex-col items-center justify-center rounded-md text-sm/6 font-medium transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-97 motion-reduce:duration-150",
                index === chosen
                  ? "bg-primary text-primary-foreground forced-colors:outline-2"
                  : "hover:bg-accent hover:text-accent-foreground",
                index !== chosen &&
                  open.length === 0 &&
                  "text-muted-foreground",
              )}
            >
              <span aria-hidden>{writeWeekday(day, "short")}</span>
              <span aria-hidden className="tabular-nums">
                {write(day, { day: "numeric" })}
              </span>
              <span className="sr-only">
                {writeDay(day)}
                {!isUnknown && `, ${text.count(count)}`}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4">
          <div
            style={
              {
                "--three": getColumns(
                  isSlim.slice(firstOfThree, firstOfThree + 3),
                ),
                "--week": getColumns(isSlim),
              } as CSSProperties
            }
            className={cn(
              "grid grid-cols-[2.75rem_minmax(0,1fr)] grid-rows-[repeat(6,auto)] @2xl:grid-cols-[2.75rem_var(--three)] @min-[63rem]:grid-cols-[2.75rem_var(--week)]",
              // Without scripts no other day could be reached, so all are there.
              "noscript:@max-[63rem]:block",
              "transition-opacity duration-150",
              loading && !isWaiting && "opacity-60 delay-150",
            )}
          >
            <div
              aria-hidden
              style={{ height: toY(to) }}
              className="relative col-start-1 row-start-4 text-xs text-muted-foreground tabular-nums noscript:@max-[63rem]:hidden"
            >
              {hoursShown.map((hour) => (
                <span
                  key={hour}
                  style={{ top: toY(hour) }}
                  className="absolute start-0 -translate-y-1/2 leading-4"
                >
                  {formatTime(toTime(hour))}
                </span>
              ))}
            </div>
            {columns.map((column, index) => {
              const { day, whole, early, late, pieces, open, isEmpty } = column;
              const isToday = day === present.day;
              const name = writeWeekday(day, "long");
              const reason = reasons.get(day) ?? text.closed;
              /** Not what is left of the night before. */
              const opening = open.findLast((each) => each.from > 0) ?? open[0];
              return (
                <div
                  key={day}
                  className={cn(
                    "row-span-6 row-start-1 grid min-w-0 grid-rows-subgrid",
                    index !== chosen && "@max-2xl:hidden",
                    (index < firstOfThree || index > firstOfThree + 2) &&
                      "@2xl:@max-[63rem]:hidden",
                    "noscript:@max-[63rem]:mt-6 noscript:@max-[63rem]:block!",
                  )}
                >
                  <Day className="px-1.5 pb-2 text-sm/6 font-semibold @max-2xl:sr-only noscript:not-sr-only noscript:px-0 noscript:pb-2">
                    <span className="sr-only">
                      {writeDay(day)}
                      {isToday && `, ${text.today.toLowerCase()}`}
                    </span>
                    <span aria-hidden>
                      {writeWeekday(day, "short")}{" "}
                      {write(day, { day: "numeric" })}
                      {isToday && (
                        <span className="block font-normal text-muted-foreground">
                          {text.today}
                        </span>
                      )}
                    </span>
                  </Day>
                  <div className={cn("row-start-2", hasWhole && "pb-1")}>
                    {whole.length > 0 && (
                      <ul className="flex flex-col">
                        {whole.map((each) => (
                          <li key={each.booking.id} className="h-7 p-px">
                            {renderBooking(each, { lines: 1, isSmall: true })}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {early.length > 0 && (
                    <div className="row-start-3 self-end pb-1">
                      {renderOutside(early)}
                    </div>
                  )}
                  <div
                    style={{ height: toY(to) }}
                    className="relative row-start-4 border-s border-b border-border bg-[repeating-linear-gradient(to_bottom,var(--border)_0_1px,transparent_1px_3.5rem)]"
                  >
                    {(isVague(day) ? [] : getClosed(open, from, to)).map(
                      (closed) => {
                        const height = toY(closed.to) - toY(closed.from);
                        return (
                          <div
                            key={closed.from}
                            style={{ top: toY(closed.from), height }}
                            className="absolute inset-x-0 overflow-hidden border-t border-border bg-muted text-sm/6 text-muted-foreground"
                          >
                            {height >= 28 && (
                              <p
                                className={cn(
                                  "px-1.5 py-0.5",
                                  isSlim[index] &&
                                    "@min-[63rem]:py-2 @min-[63rem]:ps-3 @min-[63rem]:[text-orientation:sideways] @min-[63rem]:[writing-mode:vertical-rl]",
                                )}
                              >
                                {reason}
                              </p>
                            )}
                          </div>
                        );
                      },
                    )}
                    {isWaiting && open.length > 0
                      ? places[index].map(([hour, length]) => (
                          <span
                            key={hour}
                            aria-hidden
                            style={{
                              top: hour * hourHeight,
                              height: length * hourHeight,
                            }}
                            className="absolute inset-x-0 max-h-full p-px"
                          >
                            <span className="block size-full rounded-md bg-secondary motion-safe:animate-[week-calendar-breathe_1.8s_ease-in-out_infinite] forced-colors:border" />
                          </span>
                        ))
                      : isEmpty &&
                        open.length > 0 &&
                        !isUnknown &&
                        unreadable.length === 0 && (
                          <p className="px-3 py-2 text-pretty text-muted-foreground @2xl:sr-only">
                            {text.nothing(name)}
                          </p>
                        )}
                    {pieces.length > 0 && (
                      <ol className="absolute inset-0">
                        {getGroups(pieces).map((group) =>
                          group.lanes < 3
                            ? renderGroup(group, 2)
                            : // Three only where each still has room for a name.
                              [
                                renderGroup(
                                  group,
                                  2,
                                  "@max-2xl:hidden @min-[112rem]:hidden",
                                ),
                                renderGroup(
                                  group,
                                  3,
                                  "@2xl:@max-[112rem]:hidden",
                                ),
                              ],
                        )}
                      </ol>
                    )}
                    {isToday &&
                      present.minutes >= from &&
                      present.minutes <= to && (
                        <div
                          style={{ top: toY(present.minutes) }}
                          className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-destructive"
                        >
                          <time
                            dateTime={now}
                            className={cn(
                              "absolute end-0 rounded-sm bg-background px-1 text-xs/4 font-semibold tabular-nums",
                              // A booking has its words at its top, so it
                              // stays clear of one that is about to begin.
                              present.minutes + 20 > to ||
                                pieces.some(
                                  ({ top }) =>
                                    top > present.minutes - 5 &&
                                    top < present.minutes + 20,
                                )
                                ? "bottom-0.5"
                                : "top-0",
                            )}
                          >
                            {formatTime(toTime(present.minutes))}
                          </time>
                        </div>
                      )}
                  </div>
                  {late.length > 0 && (
                    <div className="row-start-5 pt-1">
                      {renderOutside(late)}
                    </div>
                  )}
                  {onAdd && (
                    <div className="row-start-6 pt-2 noscript:hidden">
                      {!(day < present.day) && (opening || isVague(day)) && (
                        <AddBooking
                          day={writeDay(day)}
                          first={toTime(opening?.from ?? 540)}
                          text={text}
                          onAdd={(time) => onAdd(toDate(day), time)}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/** So many names in a row, and the rest behind one button. */
const mostNames = 6;
const nameButton =
  "min-h-8 max-w-full cursor-pointer touch-manipulation rounded-md border border-input bg-card px-2.5 py-1 text-start text-sm/5 font-medium text-card-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:bg-accent aria-expanded:text-accent-foreground motion-reduce:duration-150 pointer-coarse:min-h-11";

/** Nobody is called that. */
const everyone = "*";

/** As wide as the button for the rest, and as high as its words need. */
const restWidth = 26;
const restLeast = (52 / hourHeight) * 60;

/** How many lines fit into a booking, and how large they are. */
function getLook({ booking }: Known, height: number, lanes: number) {
  const inner = height - 8;
  const isSmall = lanes > 1 || inner < 40 || booking.state === "unconfirmed";
  return {
    isSmall,
    lines: Math.max(1, Math.floor(inner / (isSmall ? 16 : 20))),
  };
}

/** Where the grey blocks are while the week loads: when, and for how long. */
const places = [
  [
    [1, 1],
    [5, 2],
  ],
  [
    [0.5, 1],
    [3, 1],
  ],
  [[0, 3]],
  [
    [1, 2],
    [7, 1],
  ],
  [[2, 1]],
  [[0, 1]],
  [[1, 1]],
];

/** A button that asks for the time. */
function AddBooking({
  day,
  first,
  text,
  onAdd,
}: {
  day: string;
  /** The time it opens. */
  first: string;
  text: typeof words;
  onAdd: (time: string) => void;
}) {
  const [time, setTime] = useState(first);
  return (
    <Popover
      trigger={
        <Button
          variant="ghost"
          size="sm"
          className="h-auto min-h-8 w-full px-1.5 py-1 text-xs whitespace-normal pointer-coarse:min-h-11"
        >
          {text.add}
          <span className="sr-only">, {day}</span>
        </Button>
      }
      title={day}
      side="top"
      className="w-64"
    >
      <TimePicker
        label={text.addTime}
        value={time}
        onValueChange={setTime}
        step={30}
        hour12={false}
      />
      <Button
        data-close=""
        disabled={time === ""}
        onClick={() => onAdd(time)}
        className="mt-3 w-full pointer-coarse:h-11"
      >
        {text.addDone}
      </Button>
    </Popover>
  );
}
