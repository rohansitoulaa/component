import type {
  GonePlace,
  OwnerWithHouses,
  Place,
  PlacePage,
  PlaceWithCost,
  Result,
  Search,
  Wish,
} from "../places-type";

/** Every question. Whatever has the houses answers these. */
export type Api = {
  /** Those that fit and those that don't, each with its total or its reason. */
  getPlaces(search: Search): Promise<Result<PlacePage>>;
  getPlace(slug: string): Promise<Result<Place>>;
  /** A house that was let once. "not-found" if nobody knows it. */
  getGone(slug: string): Promise<Result<GonePlace>>;
  /** In the order asked for. One that isn't let any more is in `gone`. */
  getSome(
    slugs: string[],
    wish: Wish,
  ): Promise<Result<{ places: PlaceWithCost[]; gone: string[] }>>;
  getOwners(): Promise<Result<OwnerWithHouses[]>>;
};
