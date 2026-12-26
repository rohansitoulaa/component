import { addDays, countNights } from "@/templates/shared/lib/nights";
import { formatPrice } from "@/templates/shared/lib/site";
import type { StayCostLine } from "@/library/stay-cost/stay-cost";
import type { Agency } from "./agency-type";
import type {
  Fee,
  FeeLine,
  Place,
  PlaceWithCost,
  SeasonCost,
  Stay,
  WhyNot,
  Wish,
} from "./places-type";
import { getFewest, getSeason } from "./rules";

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

export function sayDogs(dogs: Place["dogs"]) {
  if (dogs === "yes") return "Dogs welcome";
  if (dogs === 0) return "No dogs";
  return dogs === 1 ? "One dog" : `Up to ${dogs} dogs`;
}

/** The facts in a row: "Sleeps 6, 3 bedrooms, 1 bathroom, one dog". */
export function sayFacts({
  sleeps,
  bedrooms = [],
  bathrooms = [],
  dogs,
}: Place) {
  const count = (rooms: unknown[], one: string) =>
    rooms.length === 0
      ? []
      : `${rooms.length} ${one}${rooms.length === 1 ? "" : "s"}`;
  return [
    `Sleeps ${sleeps}`,
    count(bedrooms, "bedroom"),
    count(bathrooms, "bathroom"),
    sayDogs(dogs).toLowerCase(),
  ]
    .flat()
    .join(", ");
}

export const sayMinutes = (minutes: number) =>
  minutes === 1 ? "1 minute" : `${minutes} minutes`;

/** After every total. "Everything" only where nothing can come on top. */
export const sayAllIn = (places: Pick<Place, "extras">[]) =>
  places.some(({ extras = [] }) => extras.length > 0)
    ? "every fee in"
    : "everything in";

/** What stands at a total: "3 nights, 4 of you, everything in". */
export const sayStay = (stay: Stay, places: Pick<Place, "extras">[]) =>
  `${sayLength(countNights(stay.arrive, stay.leave))}, ${sayWho(stay)}, ${sayAllIn(places)}`;

/** The same while nobody has picked nights: "3 nights this summer, 2 of you,
    everything in". */
export const saySeason = (
  { nights, season }: SeasonCost,
  wish: Wish,
  place: Pick<Place, "extras">,
) => `${sayLength(nights)} ${season}, ${sayWho(wish)}, ${sayAllIn([place])}`;

/** What the search says beside its button. */
export const searchTexts = {
  nights: "Arrive and leave",
  arrive: "Arrive",
  leave: "Leave",
  people: "People",
  adults: "Adults",
  children: "Children",
  dogs: "Dogs",
  howMany: "How many",
  done: "Done",
  to: "to",
  changeTitle: "Your stay",
  noArrive: "Pick the day you arrive.",
  noLeave: "Pick the day you leave.",
  sameDay: "Leave a day later, or more.",
  tooMany: (most: number) => `${most} people at most.`,
  failed: "That didn’t go through. Try again.",
  countPeople: (adults: number, children: number) =>
    sayParty({ adults, children, dogs: 0 }),
  countDogs: (dogs: number) => sayParty({ adults: 0, children: 0, dogs }),
  ofYou: (people: number) => sayWho({ adults: people, children: 0, dogs: 0 }),
};

/** What is on no page as a sentence, or only heard. */
export const labels = {
  menu: "Main",
  footer: "Footer",
  /** Over a field that only a bot fills in. */
  trap: "Leave this empty",
  /** Side by side. */
  takeOut: "Take out",
  same: { two: "The same in both", three: "The same in all three" },
  notSaid: "Not said",
  /** Under the first number on the road, and said for each of them. */
  minutes: "min",
  sayMinutesUp: (minutes: number) => `${sayMinutes(minutes)} up`,
};

/** One line of the sum: "3 nights at €148", "Visitor tax, 12 × €2". */
export function sayCostLine(line: StayCostLine, each: string) {
  const { what, count } = line;
  if (what === "fee") {
    return count === 1 ? line.name : `${line.name}, ${count} × ${each}`;
  }
  return `${count} ${count === 1 ? what : `${what}s`} at ${each}`;
}

/** What an extra costs before anybody has picked nights: "€12 a person". */
export function sayExtraEach(
  site: Pick<Agency, "locale" | "currency">,
  { amount, per }: Fee,
) {
  const units: Record<Fee["per"], string> = {
    stay: "",
    night: " for each night",
    "person-stay": " a person",
    "person-night": " a person for each night",
    "adult-night": " an adult for each night",
    "dog-stay": " a dog",
  };
  return sayMoney(site, amount) + units[per];
}

/** What an extra comes to: "Bed linen, if you don't bring your own: €72 for
    six". */
function sayExtra(
  site: Pick<Agency, "locale" | "currency">,
  { name, per, count, amount }: FeeLine,
  { adults, children, arrive, leave }: Stay,
) {
  const people = sayCount(adults + children);
  const nights = sayLength(countNights(arrive, leave));
  const units: Record<Fee["per"], string> = {
    stay: "",
    night: ` for ${nights}`,
    "person-stay": ` for ${people}`,
    "person-night": ` for ${people}, ${nights}`,
    "adult-night": ` for ${sayCount(adults)}, ${nights}`,
    "dog-stay": ` for ${count === 1 ? "one dog" : `${sayCount(count)} dogs`}`,
  };
  return `${name}: ${sayMoney(site, amount)}${units[per]}`;
}

/** What can come on top of these totals, each once, and with the names of its
    houses where not all of them have it. */
export function sayExtras(
  site: Pick<Agency, "locale" | "currency">,
  offers: PlaceWithCost[],
) {
  const found = new Map<string, string[]>();
  for (const { place, stay, cost } of offers) {
    if (!stay || !("total" in cost)) continue;
    for (const extra of cost.extras) {
      const text = sayExtra(site, extra, stay);
      found.set(text, [...(found.get(text) ?? []), place.name]);
    }
  }
  return [...found].map(([text, names]) =>
    names.length === offers.length ? text : `${sayList(names)}. ${text}`,
  );
}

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
    return place.dogs
      ? fill(words.fewerDogs, { count: place.dogs })
      : words.noDogs;
  }
  if (why === "too-short" && season) {
    return fill(words.tooShort, { count: getFewest(season) });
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
