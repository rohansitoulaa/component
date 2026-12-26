import {
  findPlaces,
  type Leftover,
} from "@/templates/shared/lib/find-leftovers";
import { getLeftovers } from "@/templates/shared/lib/launch";
import { addDays, getToday } from "@/templates/shared/lib/nights";
import { agency } from "./agency";
import type { Agency } from "./agency-type";
import { exampleNames, exampleWords } from "./example-names";
import { owners } from "./owners";
import { gone, places } from "./places";
import { toWholeWeeks } from "./rules";
import type { Place } from "./places-type";
import { getSeasonPrice } from "./season-price";

const weekday = (day: string) =>
  new Date(`${day}T00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "long",
  });

/** The houses by what there is to say about them, each text once. */
function group(houses: Place[], say: (place: Place) => string[]) {
  const found = new Map<string, string[]>();
  for (const place of houses)
    for (const text of new Set(say(place)))
      found.set(text, [...(found.get(text) ?? []), place.name]);
  return [...found].map(([text, names]) => `${text}: ${names.join(", ")}`);
}

/** Seasons in which people change on one day, and that don't start and end on
    it. The site counts whole weeks, and only the client knows if that is right. */
const getBorders = (today: string) => (place: Place) =>
  place.seasons
    .filter(({ until }) => until >= today)
    .flatMap((season) => {
      const { name, from, until } = season;
      const whole = toWholeWeeks(season);
      if (whole.from === from && whole.until === until) return [];
      const day = weekday(whole.from);
      return `Ask the client: "${name}" goes by whole weeks from ${day} to ${day}, but from ${from} (${weekday(from)}) until ${until} (${weekday(until)}) aren't whole ones. The site counts the weeks at both ends as part of it, ${whole.from} to ${addDays(whole.until, 1)}. If that is right, write from "${whole.from}" until "${whole.until}"`;
    });

/** What only a site with houses to stay in has to check. */
export function getHouseChecks(
  { booking, fees, usualNights, ...site }: Agency,
  houses: Place[],
): Leftover[] {
  const today = getToday(site);
  const hides = (text: string) => ({ text, hides: true });
  const lists = (text: string) => ({ text, hides: false });
  const list = (found: string[], text: string, say = hides) =>
    found.length > 0 ? [say(`${text}: ${found.join(", ")}`)] : [];

  const noPrice = houses.filter(
    (place) =>
      !getSeasonPrice(
        place,
        { adults: 1, children: 0, dogs: 0 },
        { today, fees, usualNights },
      ),
  );
  const noPhoto = houses.filter(({ photos }) => photos.length === 0);
  const owned = houses.flatMap(({ name, photos }) =>
    [...new Set(photos.map(({ src }) => src))].map((src) => ({ name, src })),
  );
  const shared = owned
    .filter(({ name, src }) =>
      owned.some((other) => other.src === src && other.name !== name),
    )
    .map(({ name }) => name);
  // A fee in a sentence is one that isn't in the total.
  const onlySaid = houses.filter(
    (place) =>
      place.fees.length + fees.length === 0 &&
      /\b(cleaning|tax|fee|linen)\b/i.test(
        JSON.stringify([place.line, place.facts, place.rules]),
      ),
  );
  const noMinimum = group(houses, ({ seasons }) =>
    seasons.flatMap(({ name, until, minNights, changeOn }) =>
      until >= today && minNights === undefined && changeOn === undefined
        ? `Nobody has said how many nights at least "${name}", so one will do`
        : [],
    ),
  );
  const legal = findPlaces(site.legal, (text) => /made up/i.test(text));
  const names = (found: Place[]) => found.map(({ name }) => name);

  return [
    ...(legal ? [hides(`Made up, in \`legal\`: ${legal}`)] : []),
    ...(site.legal.company ? [] : [hides("Nobody runs this: legal.company")]),
    ...group(houses, getBorders(today)).map(hides),
    ...noMinimum.map(lists),
    ...list(names(noPrice), "No price for the next twelve months"),
    ...list(names(noPhoto), "No photo yet, so no page shows one", lists),
    ...list([...new Set(shared)], "One photo for more than one house"),
    ...list(names(onlySaid), "A fee in a sentence that isn't in `fees`"),
    ...list(
      names(houses.filter(({ bedrooms }) => !bedrooms)),
      "Not known yet, so no page says it: bedrooms",
      lists,
    ),
    ...list(
      names(houses.filter(({ bathrooms }) => !bathrooms)),
      "Not known yet, so no page says it: bathrooms",
      lists,
    ),
    ...list(
      names(houses.filter(({ dogs }) => dogs === "yes")),
      "Dogs can come, and nobody has said how many",
      lists,
    ),
    ...(booking.kind === "engine"
      ? [
          lists(
            "Compare one stay by hand: the total here and the one in the booking system",
          ),
        ]
      : []),
  ];
}

const site = {
  ...agency,
  places: agency.data === "file" ? places : [],
  gone: agency.data === "file" ? gone : [],
  owners,
};

/** What has to go or is missing before this site can go live. */
export const leftovers = getLeftovers(site, {
  // Take one out if it is really a name of the client's.
  words: exampleNames,
  // These can be true for the client as well.
  names: exampleWords,
  checks: getHouseChecks(agency, site.places),
  hasForm: agency.booking.kind === "request",
});

/** Search engines may only show a site without anything made up. */
export const isReady = !leftovers.some(({ hides }) => hides);
