import type { Place, Shape } from "./places-type";

/** How many houses somebody still reads without a filter, and on one page. */
const mostToRead = 15;
const mostOnOnePage = 60;

/** Whether the first page is the search and the areas, and the list has its own. */
export const isLarge = (count: number) => count > mostOnOnePage;

/**
 * What the site is made of, by the houses that are there. Nobody sets anything
 * for it. The areas come in the order in which they first stand in the data.
 */
export function getShape(
  places: Pick<Place, "area" | "road" | "bedrooms">[],
): Shape {
  const areas = [...new Set(places.map(({ area }) => area))];
  const large = isLarge(places.length);
  return {
    first: large ? "areas" : "list",
    hasFilters: places.length > mostToRead,
    hasBedrooms: places.every(({ bedrooms }) => bedrooms),
    ...(large && { perPage: 24 }),
    groups: areas.map((area) => {
      const inside = places.filter((place) => place.area === area);
      // One house alone on a road is no order.
      const onRoad = inside.filter(({ road }) => road).length;
      return { area, count: inside.length, hasRoad: onRoad > 1 };
    }),
  };
}
