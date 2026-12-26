import { countNights } from "./nights";

/* Who answers a question about nights, and how a booking system gets them. */

export type DateFormat = "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY";

export type BookingAddress = {
  /** Without nights: "https://app.mews.com/distributor/<id>". */
  address: string;
  /**
   * With nights, when the system can do that. The gaps are {arrive}, {leave},
   * {nights} and {guests}: "https://...?mewsStart={arrive}&mewsEnd={leave}".
   */
  withNights?: string;
};

export type Engine = {
  /** A booking system, which knows what is free. */
  kind: "engine";
  /** How it writes days. Without it, YYYY-MM-DD. */
  dateFormat?: DateFormat;
} & BookingAddress;

export type Booking =
  | {
      /** The `owner` of the site reads the question and writes back. */
      kind: "request";
    }
  | Engine;

function writeDay(day: string, format: DateFormat = "YYYY-MM-DD") {
  const [year, month, date] = day.split("-");
  return format.replace("YYYY", year).replace("MM", month).replace("DD", date);
}

/**
 * The page of a booking system, with the nights if there are any. It is made of
 * what the file about the business says and of checked days and counts, so no
 * address of this site can make it lead anywhere else.
 */
export function fillAddress(
  { address, withNights }: BookingAddress,
  {
    arrive,
    leave,
    guests = 2,
  }: { arrive?: string; leave?: string; guests?: number },
  dateFormat?: DateFormat,
) {
  if (!withNights || !arrive || !leave) return address;
  const gaps: Record<string, string> = {
    arrive: writeDay(arrive, dateFormat),
    leave: writeDay(leave, dateFormat),
    nights: String(countNights(arrive, leave)),
    guests: String(guests),
  };
  return withNights.replace(/\{(arrive|leave|nights|guests)\}/g, (_, gap) =>
    encodeURIComponent(gaps[gap]),
  );
}
