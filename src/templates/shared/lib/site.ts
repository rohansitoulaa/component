import type { Metadata } from "next";
import type { Day, ReachableSite, Review, Site } from "./site-type";

/** The address of a page of this site. */
export function to({ base = "" }: Pick<Site, "base">, path: string) {
  return base + (path === "/" && base ? "" : path);
}

/**
 * The reviews a page may show. Made-up ones are for looking at the design, so
 * a production build never has them. There is no setting for that.
 */
export function getReviews({ reviews }: Pick<Site, "reviews">): Review[] {
  return process.env.NODE_ENV === "production"
    ? reviews.filter(({ source }) => source !== "made-up")
    : reviews;
}

/** "From $380", or "$95". */
export function formatPrice(
  { locale, currency }: Pick<Site, "locale" | "currency">,
  { amount, from }: { amount: number; from?: boolean },
) {
  const price = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
  return from ? `From ${price}` : price;
}

export function getMetadata(
  site: Pick<Site, "name" | "url" | "locale">,
  page: { path: string; title: string; description: string },
): Metadata {
  const { name, url, locale } = site;
  const { path, title, description } = page;
  return {
    metadataBase: new URL(url),
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: name,
      locale: locale.replace("-", "_"),
      url: path,
      title,
      description,
      // The one from app/opengraph-image.tsx. Next adds it by itself only
      // where a page doesn't have its own `openGraph`.
      images: { url: "/opengraph-image", width: 1200, height: 630, alt: name },
    },
    twitter: { card: "summary_large_image" },
  };
}

/** What the clock of a site needs. */
export type Clock = Pick<
  Site,
  "hours" | "closedOn" | "timeZone" | "locale" | "now"
>;

/** What the client files get, so they don't get the whole business. */
export function getClock({
  hours,
  closedOn,
  timeZone,
  locale,
  now,
}: Clock): Clock {
  return { hours, closedOn, timeZone, locale, now };
}

const days: Day[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Its date there, as midnight UTC, and the minutes since midnight. */
function readClock(timeZone: string, date: Date) {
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
    Number(parts.find((part) => part.type === type)?.value);
  return {
    today: new Date(Date.UTC(get("year"), get("month") - 1, get("day"))),
    minutes: get("hour") * 60 + get("minute"),
  };
}

const wholeDay = 24 * 60;

const getName = (day: Date) => days[(day.getUTCDay() + 6) % 7];

/**
 * When it opens and closes on a day, in minutes, or undefined when it doesn't.
 * Closing at midnight or later counts on, so 02:00 is 26 hours.
 */
function getDay({ hours, closedOn = [] }: Clock, day: Date) {
  const date = day.toISOString().slice(0, 10);
  if (closedOn.includes(date) || closedOn.includes(date.slice(5))) return;
  const found = hours.find((entry) => entry.days.includes(getName(day)));
  if (!found) return;
  const [opens, closes] = [toMinutes(found.opens), toMinutes(found.closes)];
  return { opens, closes: closes > opens ? closes : closes + wholeDay };
}

function addDays(day: Date, count: number) {
  const next = new Date(day);
  next.setUTCDate(day.getUTCDate() + count);
  return next;
}

/** The hours it is in: last night's while they still go on, or today's. */
function getShift(site: Clock, date: Date) {
  const { today, minutes } = readClock(site.timeZone, date);
  const late = minutes + wholeDay;
  const night = getDay(site, addDays(today, -1));
  if (night && late < night.closes) return { ...night, minutes: late };
  const open = getDay(site, today);
  return open && { ...open, minutes };
}

/** As people say it: "5", "5:30", "midnight", or "17:00" where the clock has 24 hours. */
function formatTime(minutes: number, locale: string) {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).formatToParts(minutes * 60_000);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const isShort = parts.some(({ type }) => type === "dayPeriod");
  if (minutes % wholeDay === 0) return isShort ? "midnight" : "00:00";
  return isShort && minutes % 60 === 0
    ? get("hour")
    : `${get("hour")}:${get("minute")}`;
}

export function isOpen(site: Clock, date: Date) {
  const shift = getShift(site, date);
  return (
    !!shift && shift.minutes >= shift.opens && shift.minutes < shift.closes
  );
}

export function getClosingTime(site: Clock, date: Date) {
  const shift = getShift(site, date);
  return shift ? formatTime(shift.closes, site.locale) : "";
}

/** Puts the closing time of that day where a sentence says {time}. */
export function fillTime(text: string, site: Clock, date: Date) {
  return text.replaceAll("{time}", getClosingTime(site, date));
}

/**
 * When somebody rings back: today until an hour before closing, otherwise
 * within two hours of opening on the next workday. Who closes after midnight
 * rings before midnight, because "before 2" in the afternoon sounds like today.
 */
export function getRingBack(site: Clock, date: Date) {
  const { locale, timeZone } = site;
  const { today, minutes } = readClock(timeZone, date);
  const open = getDay(site, today);
  const night = getDay(site, addDays(today, -1));
  const ends = [
    // Counted from today's midnight, so last night's 02:00 is 120.
    ...(night ? [night.closes - wholeDay] : []),
    ...(open ? [Math.min(open.closes, wholeDay), open.closes] : []),
  ];
  const end = ends.find((end) => minutes < end - 60);
  if (end !== undefined) return `before ${formatTime(end, locale)}`;
  for (let ahead = 1; ahead <= 21; ahead++) {
    const next = addDays(today, ahead);
    const opening = getDay(site, next);
    if (!opening) continue;
    const date = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      month: "long",
      day: "numeric",
    }).format(next);
    // "On Monday" is the next one, so a later one has its date.
    const when =
      ahead === 1
        ? "tomorrow"
        : `on ${ahead < 7 ? getName(next) : `${getName(next)}, ${date},`}`;
    return `${when} before ${formatTime(opening.opens + 120, locale)}`;
  }
  return "soon";
}

/**
 * A visitor's number, written like the number of the business, in one piece.
 * One with another count of digits stays as they wrote it.
 */
export function formatPhone(
  { label, href }: ReachableSite["phone"],
  number: string,
) {
  const count = label.replaceAll(/\D/g, "").length;
  const code = href.replaceAll(/\D/g, "").slice(0, -count);
  let digits = number.replaceAll(/\D/g, "");
  if (digits.length === count + code.length && digits.startsWith(code)) {
    digits = digits.slice(code.length);
  }
  let at = 0;
  const written =
    digits.length === count
      ? label.replaceAll(/\d/g, () => digits[at++])
      : number;
  return written
    .replaceAll(" ", "\u00a0")
    .replaceAll(/\u2060?-\u2060?/g, "\u2060-\u2060");
}
