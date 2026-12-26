import {
  findPlaces,
  type Leftover,
} from "@/templates/shared/lib/find-leftovers";
import { getLeftovers } from "@/templates/shared/lib/launch";
import { getToday } from "@/templates/shared/lib/nights";
import { agency } from "./agency";
import type { Agency } from "./agency-type";
import { owners } from "./owners";
import { places } from "./places";
import type { Place } from "./places-type";
import { getSeasonPrice } from "./season-price";

/** What only a site with houses to stay in has to check. */
export function getHouseChecks(
  { booking, fees, ...site }: Agency,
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
        { today, fees },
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
  const legal = findPlaces(site.legal, (text) => /made up/i.test(text));
  const names = (found: Place[]) => found.map(({ name }) => name);

  return [
    ...(legal ? [hides(`Made up, in \`legal\`: ${legal}`)] : []),
    ...list(names(noPrice), "No price for the next twelve months"),
    ...list(names(noPhoto), "No photo yet, so its minutes stand there", lists),
    ...list([...new Set(shared)], "One photo for more than one house"),
    ...list(names(onlySaid), "A fee in a sentence that isn't in `fees`"),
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
  owners,
};

/** What has to go or is missing before this site can go live. */
export const leftovers = getLeftovers(site, {
  // Take one out if it is really a name of the client's.
  words: [
    "Varnside",
    "The Mill",
    "Resi",
    "Lechners",
    "Burgi",
    "Under the Tooth",
    "Weir House",
    "Last Stop",
  ],
  checks: getHouseChecks(agency, site.places),
  hasForm: agency.booking.kind === "request",
});

/** Search engines may only show a site without anything made up. */
export const isReady = !leftovers.some(({ hides }) => hides);
