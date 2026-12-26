import type { RequestAnswer } from "./post-form";
import type { Site } from "./site-type";

/* Days are written as YYYY-MM-DD and counted in UTC, so no clock change makes
   one shorter. Only `getLocalTime` asks what time it is, where the house is. */

const dayLength = 86_400_000;
const toTime = (day: string) => Date.parse(`${day}T00:00Z`);

export function addDays(day: string, count: number) {
  return new Date(toTime(day) + count * dayLength).toISOString().slice(0, 10);
}

export function countNights(arrive: string, leave: string) {
  return Math.round((toTime(leave) - toTime(arrive)) / dayLength);
}

/** Whether it is a day on the calendar. 31 February isn't. */
export function isDay(text: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(text)) return false;
  const time = toTime(text);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

/** The time on a clock at the house, as YYYY-MM-DDTHH:MM. */
export function getLocalTime(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Today at the house. A stopped clock counts. */
export function getToday({ timeZone, now }: Pick<Site, "timeZone" | "now">) {
  const date = now ? new Date(now) : new Date();
  return getLocalTime(timeZone, date).slice(0, 10);
}

/** Every night the house is shut, from the first and the last of each time. */
export function getClosedNights({
  closed = [],
}: {
  closed?: { from: string; until: string }[];
}) {
  return closed.flatMap(({ from, until }) =>
    Array.from({ length: Math.max(countNights(from, until) + 1, 0) }, (_, i) =>
      addDays(from, i),
    ),
  );
}

/** The most nights an address can ask for. */
const mostNights = 28;

/** Too few nights, a night when the house is shut, or a day that has ended. */
export const nightProblems = ["too-short", "closed", "over"] as const;
export type NightProblem = (typeof nightProblems)[number];

export type BookAnswer = RequestAnswer & {
  why?: NightProblem;
  /** At the house, when it is "over". The page may be from yesterday. */
  today?: string;
};

/** Whether somebody could stay for these nights, as far as a calendar knows. */
export function isStay(
  arrive: string,
  leave: string,
  today: string,
  most = mostNights,
) {
  if (!isDay(arrive) || !isDay(leave) || arrive < today) return false;
  const nights = countNights(arrive, leave);
  return nights >= 1 && nights <= most;
}
