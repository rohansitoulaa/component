import type { Metadata } from "next";
import type { Business, Day, Review, Service } from "./business-type";

/** The address of a page of this site. */
export function to({ base = "" }: Pick<Business, "base">, path: string) {
  return base + (path === "/" && base ? "" : path);
}

/**
 * The reviews a page may show. Made-up ones are for looking at the design, so
 * a production build never has them. There is no setting for that.
 */
export function getReviews({ reviews }: Pick<Business, "reviews">): Review[] {
  return process.env.NODE_ENV === "production"
    ? reviews.filter(({ source }) => source !== "made-up")
    : reviews;
}

/** "From $380", or "$95 for the look". */
export function getPrice(
  { locale, currency }: Pick<Business, "locale" | "currency">,
  { price: { amount, from, note } }: Pick<Service, "price">,
) {
  const price = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
  return [from && "From", price, note].filter(Boolean).join(" ");
}

export function getMetadata(
  business: Business,
  page: { path: string; title: string; description: string },
): Metadata {
  const { name, url, locale } = business;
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
    },
  };
}

export type OpeningHours = Pick<Business, "hours" | "timeZone" | "locale">;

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

/** The day, and the minutes since midnight, where the business is. */
function getClock(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: days.indexOf(get("weekday") as Day),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** When it opens and closes on a day, in minutes, or undefined when it doesn't. */
function getDay({ hours }: OpeningHours, day: number) {
  const found = hours.find((entry) => entry.days.includes(days[day]));
  return (
    found && { opens: toMinutes(found.opens), closes: toMinutes(found.closes) }
  );
}

/** As people say it: "5", "5:30", or "17:00" where the clock has 24 hours. */
function formatTime(minutes: number, locale: string) {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).formatToParts(minutes * 60_000);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const isShort = parts.some(({ type }) => type === "dayPeriod");
  return isShort && minutes % 60 === 0
    ? get("hour")
    : `${get("hour")}:${get("minute")}`;
}

export function isOpen(business: OpeningHours, date: Date) {
  const { day, minutes } = getClock(business.timeZone, date);
  const today = getDay(business, day);
  return !!today && minutes >= today.opens && minutes < today.closes;
}

export function getClosingTime(business: OpeningHours, date: Date) {
  const { day } = getClock(business.timeZone, date);
  const today = getDay(business, day);
  return today ? formatTime(today.closes, business.locale) : "";
}

/**
 * When somebody rings back: today until an hour before closing, otherwise
 * within two hours of opening on the next workday.
 */
export function getRingBack(business: OpeningHours, date: Date) {
  const { locale, timeZone } = business;
  const { day, minutes } = getClock(timeZone, date);
  const today = getDay(business, day);
  if (today && minutes < today.closes - 60) {
    return `before ${formatTime(today.closes, locale)}`;
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = (day + ahead) % 7;
    const opening = getDay(business, next);
    if (!opening) continue;
    const when = ahead === 1 ? "tomorrow" : `on ${days[next]}`;
    return `${when} before ${formatTime(opening.opens + 120, locale)}`;
  }
  return "soon";
}
