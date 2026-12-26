import { getToday } from "@/templates/shared/lib/nights";
import { getOffer } from "../cost";
import type {
  GoneHouse,
  GonePlace,
  Owner,
  OwnerWithHouses,
  Place,
  PlacePage,
  PlaceWithCost,
  Result,
  Search,
  StaySite,
  Terms,
  Wish,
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
      "total" in cost ? cost.total : Infinity;
    return offers.toSorted((a, b) =>
      total(a) === total(b) ? 0 : total(a) - total(b),
    );
  }
  return offers;
}

type Files = {
  places: Place[];
  gone?: GoneHouse[];
  owners: Owner[];
  site: Pick<StaySite, "now" | "timeZone" | "fees" | "usualNights">;
};

/** What the files answer, at once. The preview asks this one. */
export function createAnswers({ places, gone = [], owners, site }: Files) {
  const inOrder = sortByRoad(places);
  const shape = getShape(places);
  // Asked each time, because the site runs for longer than a day.
  const getTerms = (): Terms => ({
    today: getToday(site),
    fees: site.fees,
    usualNights: site.usualNights,
  });

  return {
    getPlaces({ area: asked, ...rest }: Search): Result<PlacePage> {
      // Anybody can write an address. An area that isn't there is none.
      const area = shape.groups.find((group) => group.area === asked)?.area;
      // Where one house doesn't say its bedrooms, nobody can leave houses out by
      // them: that one would be gone without a word.
      const search = {
        ...rest,
        ...(!shape.hasBedrooms && { bedrooms: undefined }),
        ...(area && { area }),
      };
      const { bedrooms = 0, sort } = search;
      const terms = getTerms();
      const offers = inOrder
        .filter(
          (place) =>
            (!area || place.area === area) &&
            (place.bedrooms?.length ?? 0) >= bedrooms,
        )
        .map((place) => getOffer(place, search, terms));

      // A house that fits and has no price yet is still one that fits.
      const isFit = ({ cost }: PlaceWithCost) =>
        cost.ok || (!search.arrive && cost.why === "no-price-yet");
      const fits = sortBy(sort, offers.filter(isFit));
      const others = offers.filter((offer) => !isFit(offer));
      const isTooSmall = others.every(
        ({ cost }) => !cost.ok && cost.why === "too-many-people",
      );
      const [largest] = isTooSmall ? sortBy("beds", others) : [];
      // The pages go on through those that don't fit, so none is left out.
      const { perPage = Math.max(offers.length, 1) } = shape;
      const pages = Math.max(Math.ceil(offers.length / perPage), 1);
      const page = Math.min(search.page, pages);
      const [start, end] = [(page - 1) * perPage, page * perPage];
      const after = (at: number) => Math.max(at - fits.length, 0);
      return {
        ok: true,
        data: {
          search: { ...search, page },
          fits: fits.slice(start, end),
          others: others.slice(after(start), after(end)),
          ...(largest && {
            largest: { name: largest.place.name, sleeps: largest.place.sleeps },
          }),
          found: fits.length,
          total: offers.length,
          pages,
          shape,
        },
      };
    },

    getPlace(slug: string): Result<Place> {
      const place = places.find((one) => one.slug === slug);
      return place
        ? { ok: true, data: place }
        : { ok: false, problem: "not-found" };
    },

    getGone(slug: string): Result<GonePlace> {
      const house = gone.find((one) => one.slug === slug);
      if (!house) return { ok: false, problem: "not-found" };
      const { name, area, minutesUp } = house;
      const road = inOrder.filter((place) => place.area === area && place.road);
      const before = road.findLast(
        (place) => place.road && place.road.minutesUp <= (minutesUp ?? -1),
      );
      const next = road.find(
        (place) => place.road && place.road.minutesUp > (minutesUp ?? Infinity),
      );
      const near = [before, next].flatMap((place) =>
        place ? { slug: place.slug, name: place.name, line: place.line } : [],
      );
      return { ok: true, data: { name, near } };
    },

    getSome(
      slugs: string[],
      wish: Wish,
    ): Result<{ places: PlaceWithCost[]; gone: string[] }> {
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

    getOwners(): Result<OwnerWithHouses[]> {
      return {
        ok: true,
        data: owners.map((owner) => ({
          ...owner,
          houses: inOrder.flatMap((place) =>
            place.owner === owner.slug
              ? {
                  slug: place.slug,
                  name: place.name,
                  line: place.line,
                  area: place.area,
                  road: place.road,
                }
              : [],
          ),
        })),
      };
    },
  };
}

/** Answers from the files, up to a few hundred houses. */
export function createFile(files: Files): Api {
  const answers = createAnswers(files);
  return {
    getPlaces: async (search) => answers.getPlaces(search),
    getPlace: async (slug) => answers.getPlace(slug),
    getGone: async (slug) => answers.getGone(slug),
    getSome: async (slugs, wish) => answers.getSome(slugs, wish),
    getOwners: async () => answers.getOwners(),
  };
}
