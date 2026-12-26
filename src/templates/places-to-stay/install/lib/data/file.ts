import { getToday } from "@/templates/shared/lib/nights";
import { getOffer } from "../cost";
import type {
  Owner,
  Place,
  PlaceWithCost,
  Search,
  StaySite,
  Terms,
} from "../places-type";
import { getShape } from "../shape";
import type { Api } from "./api";

/** In the order of the areas, then up the road, then as they stand in the file. */
function sortByRoad(places: Place[]) {
  const areas = getShape(places).groups.map(({ area }) => area);
  const minutes = ({ road }: Place) => road?.minutesUp ?? Infinity;
  return places.toSorted(
    (a, b) =>
      areas.indexOf(a.area) - areas.indexOf(b.area) ||
      // Two without a road would be Infinity less Infinity.
      (minutes(a) === minutes(b) ? 0 : minutes(a) - minutes(b)),
  );
}

/** Those that are equal stay in the order of the road. */
function sortBy(sort: Search["sort"], offers: PlaceWithCost[]) {
  if (sort === "beds")
    return offers.toSorted((a, b) => b.place.sleeps - a.place.sleeps);
  if (sort === "price") {
    const total = ({ cost }: PlaceWithCost) =>
      cost.ok ? cost.total : Infinity;
    return offers.toSorted((a, b) =>
      total(a) === total(b) ? 0 : total(a) - total(b),
    );
  }
  return offers;
}

/** Answers from the files, up to a few hundred houses. */
export function createFile({
  places,
  owners,
  site,
}: {
  places: Place[];
  owners: Owner[];
  site: Pick<StaySite, "now" | "timeZone" | "fees">;
}): Api {
  const inOrder = sortByRoad(places);
  const shape = getShape(places);
  // Asked each time, because the site runs for longer than a day.
  const getTerms = (): Terms => ({ today: getToday(site), fees: site.fees });

  return {
    async getPlaces(search) {
      const { area, bedrooms = 0, sort } = search;
      const terms = getTerms();
      const offers = inOrder
        .filter(
          (place) =>
            (!area || place.area === area) && place.bedrooms.length >= bedrooms,
        )
        .map((place) => getOffer(place, search, terms));

      // A house that fits and has no price yet is still one that fits.
      const isFit = ({ cost }: PlaceWithCost) =>
        cost.ok || (!search.arrive && cost.why === "no-price-yet");
      const fits = sortBy(sort, offers.filter(isFit));
      const { perPage = Math.max(fits.length, 1) } = shape;
      const pages = Math.max(Math.ceil(fits.length / perPage), 1);
      const page = Math.min(search.page, pages);
      return {
        ok: true,
        data: {
          search: { ...search, page },
          fits: fits.slice((page - 1) * perPage, page * perPage),
          others: offers.filter((offer) => !isFit(offer)),
          found: fits.length,
          total: offers.length,
          pages,
          shape,
        },
      };
    },

    async getPlace(slug) {
      const place = places.find((one) => one.slug === slug);
      return place
        ? { ok: true, data: place }
        : { ok: false, problem: "not-found" };
    },

    async getSome(slugs, wish) {
      const terms = getTerms();
      const found: PlaceWithCost[] = [];
      const gone: string[] = [];
      for (const slug of new Set(slugs)) {
        const place = places.find((one) => one.slug === slug);
        if (place) found.push(getOffer(place, wish, terms));
        else gone.push(slug);
      }
      return { ok: true, data: { places: found, gone } };
    },

    async getOwners() {
      return { ok: true, data: owners };
    },
  };
}
