import { business } from "./business";
import { findInFiles } from "@/templates/shared/lib/find-in-files";
import {
  findPlaces,
  type Leftover,
} from "@/templates/shared/lib/find-leftovers";
import { getLeftovers } from "@/templates/shared/lib/launch";
import { getRingBack } from "@/templates/shared/lib/site";
import type { Business } from "./business-type";

/** What only the examples are called, so the site waits until it is gone. */
export const exampleWords = [
  ...["Thackle Roofing", "14 Mill Road", "Josie Thackle"],
  ...["Wes Amaro", "Dean Pruitt"],
  ...["Dana Whitlow", "Marcus Bell", "Priya Raman"],
  ...["Wrenlow Plumbing", "9 Depot Street", "Nora Wrenlow"],
  ...["Sam Okafor", "Ruth Lindqvist"],
  ...["Tom Abelard", "Ines Calloway", "Leo Marchetti"],
];

/** Names that a client, a town or a street can have too. They are only listed. */
export const exampleNames = [
  ...["Thackle", "Josie", "Biscuit", "Wrenlow", "Nora"],
  ...["Marrow Creek", "Tilden", "Upper Sawyer", "Pine Fork", "Mill Road"],
  ...["Coldwater Flat", "Teller Gap", "Nettle Lake", "Old Ferry"],
  ...["Lower Birch", "Depot Street"],
];

/** What only the trade of an example says, by its `schemaType`. */
const trades = {
  RoofingContractor:
    /\b(roof(s|er|ers|ing)?|shingles?|flashing|tarps?|chimney|attic|skylight)\b/i,
  Plumber: /\b(plumbing|water heater|drains?)\b/i,
};

/** Where the towns of the examples are on their maps. */
const examplePlaces =
  /^(37\.5 63\.3|77 38|53 17|15 34|80 78|55 44|83 24|22 29|24 66|76 82)$/;

/** What only this template has to look for. */
export function getChecks({
  area,
  hours,
  closedOn,
  license,
  locale,
  look,
  ringBack,
  schemaType,
  timeZone,
  ...others
}: Business): Leftover[] {
  const places = [area.yard, ...area.places].filter((place) => !!place);
  const copied = places.filter(
    (place) =>
      examplePlaces.test(`${place.x} ${place.y}`) ||
      ("road" in place && /^M(150 190|220 132) /.test(place.road ?? "")),
  );
  const checks: Leftover[] = [];

  if (copied.length > 0) {
    const list = copied.map((place) =>
      "name" in place ? place.name : place.label,
    );
    checks.push({
      text: `A position or road from the example's map: ${list.join(", ")}. Without positions the towns are a list`,
      hides: true,
    });
  }
  if (/^M(8 152 212|6 126H296)/.test(look.footerLine ?? "")) {
    checks.push({
      text: "The line over the name in the footer is drawn for the example: look.footerLine",
      hides: true,
    });
  }
  if (ringBack === undefined) {
    // In the first minute of an opening day, and in the last one.
    const clock = { hours, closedOn, timeZone, locale };
    const says = [
      ...new Set(
        Array.from({ length: 168 }, (_, hour) =>
          getRingBack(clock, new Date(Date.UTC(2026, 5, 1, hour))),
        ).filter((text) => text.startsWith("before")),
      ),
    ];
    checks.push({
      text: `A promise the owner has to say yes to: the form says somebody rings "${says.join('" or "')}" that day, or two hours after opening the next. Then set ringBack: "agreed", or "none" to leave the time out`,
      hides: true,
    });
  }
  for (const [trade, words] of Object.entries(trades)) {
    if (trade === schemaType) continue;
    const found = findPlaces({ ...others, look: undefined }, (text) =>
      words.test(text.replaceAll(/https?:\S+/g, "")),
    );
    if (found) {
      checks.push({
        text: `A word of the example's trade (${trade}), fine if the client says it: ${found}`,
        hides: false,
      });
    }
  }
  if (license === undefined) {
    checks.push({
      text: "No license number: license, or false when none is needed",
      hides: false,
    });
  }
  return checks;
}

/** What has to go or is missing before this site can go live. */
export const leftovers = getLeftovers(business, {
  words: exampleWords,
  names: exampleNames,
  checks: getChecks(business),
});

/** Search engines may only show a site without anything made up. */
export const isReady = !leftovers.some(({ hides }) => hides);

/** With the other files too, which only a build has to read. */
export function getAllLeftovers(): Leftover[] {
  const files = findInFiles(
    [...exampleWords, ...exampleNames],
    ["lib/business.ts", "lib/leftovers.ts"],
  );
  return [
    ...leftovers,
    ...files.map((file) => ({
      text: `A name from the example in ${file}`,
      hides: false,
    })),
  ];
}
