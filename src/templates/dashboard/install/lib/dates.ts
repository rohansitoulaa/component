/* Days are written as YYYY-MM-DD and counted in UTC, so no clock change makes
   one shorter. Moments have an offset. What a clock shows is always the time of
   the place, never that of the computer. */

const dayLength = 86_400_000;

export function addDays(day: string, count: number) {
  const time = Date.parse(`${day}T00:00Z`) + count * dayLength;
  return new Date(time).toISOString().slice(0, 10);
}

/** Making one takes long, and a list asks for thousands of times. */
const clocks = new Map<string, Intl.DateTimeFormat>();

function getClock(timeZone: string) {
  const clock =
    clocks.get(timeZone) ??
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
  clocks.set(timeZone, clock);
  return clock;
}

/** What the clock at the place shows, as YYYY-MM-DDTHH:MM. */
export function getLocalTime(timeZone: string, moment: string) {
  const parts = getClock(timeZone).formatToParts(new Date(moment));
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** The day a night began on. What is written before `dayStartsAt` still
    belongs to the night before. */
export function getNight(localTime: string, dayStartsAt: string) {
  const [day, time] = localTime.split("T");
  return time < dayStartsAt ? addDays(day, -1) : day;
}

/** The Monday of the week that a day is in. */
export function getMonday(day: string) {
  const weekday = new Date(`${day}T00:00Z`).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

/** "Monday 7 to Sunday 13 June". */
export function formatPeriod(from: string, until: string) {
  const isOneMonth = from.slice(0, 7) === until.slice(0, 7);
  const first = formatDay(from);
  return `${isOneMonth ? first.replace(/ \S+$/, "") : first} to ${formatDay(until)}`;
}

const weekdays = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday";
const months =
  "January February March April May June July August September October November December";

/** "Sunday 13 June", or "Sun 13 Jun" in short. */
export function formatDay(day: string, { short = false } = {}) {
  const date = new Date(`${day}T00:00Z`);
  const weekday = weekdays.split(" ")[date.getUTCDay()];
  return `${short ? weekday.slice(0, 3) : weekday} ${formatDate(day, { short })}`;
}

/** "13 June", or "13 Jun" in short. */
export function formatDate(day: string, { short = false } = {}) {
  const [, month, date] = day.split("-").map(Number);
  const name = months.split(" ")[month - 1];
  return `${date} ${short ? name.slice(0, 3) : name}`;
}

export const getMonthName = (day: string) => formatDate(day).split(" ")[1];
