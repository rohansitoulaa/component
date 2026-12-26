import type { Agency } from "../install/lib/agency-type";
import { places } from "../install/lib/places";
import type { Owner, Place } from "../install/lib/places-type";
import { fill } from "../install/lib/words";

/* As many houses as somebody asks for, on several roads, to see what the
   template does with them. Some have no photo, some no price yet, one name has
   sixty letters and one house costs a lot. */

const areas = [
  "The valley",
  "Lower Reiss",
  "Upper Reiss",
  "The lake road",
  "Hollen",
  "Behind the pass",
];
const first = ["Old", "Upper", "Lower", "Red", "Stone", "Long", "Far", "Low"];
const second = [
  "Mill",
  "Barn",
  "Sawmill",
  "Orchard",
  "Ferry House",
  "Bell House",
  "Quarry",
  "Dairy",
  "Granary",
  "Lodge",
];
const longName = "The House of the Two Sisters beside the Old Ferry at Hollen";

export const manyOwners: Owner[] = [
  { slug: "the-families", name: "The families", line: "They live here too." },
];

export function getManyHouses(count: number, roads: number): Place[] {
  return Array.from({ length: count }, (_, index) => {
    const model = places[index % places.length];
    const area = index % roads;
    const round = Math.floor(index / (first.length * second.length));
    const name =
      index === 3
        ? longName
        : `${first[index % first.length]} ${second[Math.floor(index / first.length) % second.length]}${round > 0 ? ` ${round + 1}` : ""}`;
    return {
      ...model,
      slug: `house-${index + 1}`,
      name,
      owner: manyOwners[0].slug,
      area: areas[area],
      // Nothing is in order by the lake, and nobody counted the minutes.
      road:
        area === 3
          ? undefined
          : {
              minutesUp: 2 + Math.floor(index / roads),
              stop: model.road?.stop ?? "Stop",
            },
      photos: index % 7 === 6 ? [] : model.photos,
      seasons:
        index % 13 === 12
          ? []
          : index === 4
            ? model.seasons.map(({ week, ...season }) => ({
                ...season,
                ...(week && { week: week * 25 }),
                night: season.night * 25,
              }))
            : model.seasons,
    };
  });
}

/** So many houses aren't up one road. */
export function withManyRoads(agency: Agency, roads: number): Agency {
  const { copy } = agency;
  return {
    ...agency,
    copy: {
      ...copy,
      home: {
        ...copy.home,
        title: "{count} houses, and somebody who knows each one",
        text: fill(
          "{roads} roads out of one small town. Resi has a list of who has which keys.",
          { roads },
        ),
        all: "All {count}, road by road",
        order: "Road by road",
      },
    },
  };
}
