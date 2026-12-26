import { addDays, countNights } from "@/templates/shared/lib/nights";
import { formatPrice } from "@/templates/shared/lib/site";
import type { Agency } from "./agency-type";
import type { Place, SeasonCost, Stay, WhyNot, Wish } from "./places-type";
import { getSeason } from "./rules";

/* Numbers, nights and reasons as somebody would say them. For a site in another
   language, this is the file to change besides the two with the sentences. */

const numbers =
  "none one two three four five six seven eight nine ten eleven twelve".split(
    " ",
  );

/** "seven", and "13" from thirteen on. */
export const sayCount = (count: number) => numbers[count] ?? `${count}`;

const startSentence = (text: string) =>
  text.slice(0, 1).toUpperCase() + text.slice(1);

/** "Weir House, The Smithy and Last Stop". */
export const sayList = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Fills the gaps of a sentence. A number becomes a word, large at the start. */
export function fill(text: string, gaps: Record<string, string | number>) {
  return text.replaceAll(/\{(\w+)\}/g, (whole, name: string, at: number) => {
    const value = gaps[name];
    if (value === undefined) return whole;
    if (typeof value === "string") return value;
    return at === 0 ? startSentence(sayCount(value)) : sayCount(value);
  });
}

function format(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00Z`));
}

/** "11 to 14 June", "30 May to 2 June", "6 to 9 January 2028". */
export function sayNights(
  { arrive, leave }: { arrive: string; leave: string },
  today: string,
) {
  const isFar = leave.slice(0, 4) !== today.slice(0, 4);
  const end = format(leave, {
    day: "numeric",
    month: "long",
    ...(isFar && { year: "numeric" }),
  });
  const isOneMonth = arrive.slice(0, 7) === leave.slice(0, 7);
  const start = format(arrive, {
    day: "numeric",
    ...(!isOneMonth && { month: "long" }),
    ...(isFar &&
      arrive.slice(0, 4) !== leave.slice(0, 4) && { year: "numeric" }),
  });
  return `${start} to ${end}`;
}

export const sayMonth = (day: string, today: string) =>
  format(day, {
    month: "long",
    ...(day.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
  });

/** "3 nights", "one night". */
export const sayLength = (nights: number) =>
  nights === 1 ? "1 night" : `${nights} nights`;

/** "4 adults, 1 child, 2 dogs", for the message. */
export function sayParty({ adults, children, dogs }: Wish) {
  const count = (many: number, one: string, more: string) =>
    many === 0 ? [] : `${many} ${many === 1 ? one : more}`;
  return [
    count(adults, "adult", "adults"),
    count(children, "child", "children"),
    count(dogs, "dog", "dogs"),
  ]
    .flat()
    .join(", ");
}

/** "€543" from whole cents. */
export function sayMoney(
  site: Pick<Agency, "locale" | "currency">,
  cents: number,
) {
  return formatPrice(site, { amount: cents / 100 });
}

/** "4 of you", "just you and a dog". In a heading a number is a word. */
export function sayWho(
  { adults, children, dogs }: Wish,
  say: (count: number) => string = String,
) {
  const people = adults + children;
  const who = people === 1 ? "just you" : `${say(people)} of you`;
  if (dogs === 0) return who;
  return `${who} and ${dogs === 1 ? "a dog" : `${say(dogs)} dogs`}`;
}

export const sayDogs = (dogs: number) =>
  dogs === 0 ? "No dogs" : dogs === 1 ? "One dog" : `Up to ${dogs} dogs`;

/** The facts in a row: "Sleeps 6, 3 bedrooms, 1 bathroom, one dog". */
export function sayFacts({ sleeps, bedrooms, bathrooms, dogs }: Place) {
  const count = (rooms: unknown[], one: string) =>
    `${rooms.length} ${one}${rooms.length === 1 ? "" : "s"}`;
  return `Sleeps ${sleeps}, ${count(bedrooms, "bedroom")}, ${count(bathrooms, "bathroom")}, ${sayDogs(dogs).toLowerCase()}`;
}

export const sayMinutes = (minutes: number) =>
  minutes === 1 ? "1 minute" : `${minutes} minutes`;

/** What stands at a total: "3 nights, 4 of you, everything in". */
export const sayStay = (stay: Stay) =>
  `${sayLength(countNights(stay.arrive, stay.leave))}, ${sayWho(stay)}, everything in`;

/** The same while nobody has picked nights: "3 nights this summer, 2 of you,
    everything in". */
export const saySeason = ({ nights, season }: SeasonCost, wish: Wish) =>
  `${sayLength(nights)} ${season}, ${sayWho(wish)}, everything in`;

/** "€358", or "€358 to €402" when not every stay costs the same. */
export const sayRange = (
  site: Pick<Agency, "locale" | "currency">,
  { least, most }: SeasonCost,
) =>
  least === most
    ? sayMoney(site, least)
    : `${sayMoney(site, least)} to ${sayMoney(site, most)}`;

/** Why a house doesn't fit, in one sentence. */
export function sayWhy(
  { copy: { why: words } }: Pick<Agency, "copy">,
  place: Place,
  wish: Wish,
  { why }: WhyNot,
  today: string,
) {
  const { arrive = today, leave = today } = wish;
  const season = getSeason(place, arrive);
  if (why === "too-many-people") {
    return fill(words.tooMany, { count: place.sleeps });
  }
  if (why === "no-dogs") {
    return place.dogs === 0
      ? words.noDogs
      : fill(words.fewerDogs, { count: place.dogs });
  }
  if (why === "too-short" && season) {
    return fill(words.tooShort, { count: season.minNights });
  }
  if (why === "wrong-day") {
    // The day can be the one of the season they leave in.
    const strict =
      season?.changeOn === undefined
        ? getSeason(place, addDays(leave, -1))
        : season;
    if (strict?.changeOn !== undefined) {
      // 4 January 1970 was a Sunday, which is 0.
      const day = format(addDays("1970-01-04", strict.changeOn), {
        weekday: "long",
      });
      return fill(words.wrongDay, {
        day,
        month: sayMonth(addDays(strict.until, 1), today),
      });
    }
  }
  if (why === "closed") {
    const time = place.closed?.find(
      ({ from, until }) => from < leave && arrive <= until,
    );
    if (time) {
      const [from, until] = sayNights(
        { arrive: time.from, leave: time.until },
        today,
      ).split(" to ");
      return fill(words.closed, { from, until });
    }
  }
  if (why === "no-price-yet") {
    let night = arrive;
    while (night < leave && getSeason(place, night)) night = addDays(night, 1);
    return fill(words.noPrice, { month: sayMonth(night, today) });
  }
  return words.over;
}
