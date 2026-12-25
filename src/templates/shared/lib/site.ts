import type { Metadata } from "next";
import type { Day, Review, Site } from "./site-type";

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
export type Clock = Pick<Site, "hours" | "timeZone" | "locale" | "now">;

/** What the client files get, so they don't get the whole business. */
export function getClock({ hours, timeZone, locale, now }: Clock): Clock {
  return { hours, timeZone, locale, now };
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

/** The day, and the minutes since midnight, where the business is. */
function readClock(timeZone: string, date: Date) {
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
function getDay({ hours }: Clock, day: number) {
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

export function isOpen(site: Clock, date: Date) {
  const { day, minutes } = readClock(site.timeZone, date);
  const today = getDay(site, day);
  return !!today && minutes >= today.opens && minutes < today.closes;
}

export function getClosingTime(site: Clock, date: Date) {
  const { day } = readClock(site.timeZone, date);
  const today = getDay(site, day);
  return today ? formatTime(today.closes, site.locale) : "";
}

/**
 * When somebody rings back: today until an hour before closing, otherwise
 * within two hours of opening on the next workday.
 */
export function getRingBack(site: Clock, date: Date) {
  const { locale, timeZone } = site;
  const { day, minutes } = readClock(timeZone, date);
  const today = getDay(site, day);
  if (today && minutes < today.closes - 60) {
    return `before ${formatTime(today.closes, locale)}`;
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = (day + ahead) % 7;
    const opening = getDay(site, next);
    if (!opening) continue;
    const when = ahead === 1 ? "tomorrow" : `on ${days[next]}`;
    return `${when} before ${formatTime(opening.opens + 120, locale)}`;
  }
  return "soon";
}

/**
 * A visitor's number, written like the number of the business, in one piece.
 * One with another count of digits stays as they wrote it.
 */
export function formatPhone({ label, href }: Site["phone"], number: string) {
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
