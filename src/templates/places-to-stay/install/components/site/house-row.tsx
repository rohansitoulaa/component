import type { RoadListItem } from "@/library/road-list/road-list";
import type { Agency } from "../../lib/agency-type";
import type { PlaceWithCost, Search } from "../../lib/places-type";
import { toHref } from "../../lib/search";
import {
  sayFacts,
  sayRange,
  saySeason,
  sayStay,
  sayWhy,
} from "../../lib/words";
import { HousePhoto } from "./house-photo";

/** A house as a row on the road, with one whole price and what it is for. */
export function getHouseRow({
  agency,
  today,
  search,
  offer: { place, stay, cost },
  first,
}: {
  agency: Agency;
  today: string;
  search: Search;
  offer: PlaceWithCost;
  /** Its photo is on the first screen. */
  first: boolean;
}): RoadListItem {
  const season = "season" in cost ? cost : undefined;
  const isOne = season?.least === season?.most;
  return {
    id: place.slug,
    // By price or beds it isn't the order of the road, so there is no line.
    at: search.sort ? undefined : place.road?.minutesUp,
    name: place.name,
    href: toHref(agency, `/places/${place.slug}`, search),
    text: place.line,
    detail: sayFacts(place),
    image:
      place.photos.length > 0 ? (
        <HousePhoto
          first={first}
          place={place}
          sizes="(min-width: 1280px) 420px, (min-width: 1024px) 340px, (min-width: 768px) 40vw, 100vw"
        />
      ) : undefined,
    price:
      "total" in cost ? cost.total : isOne && season ? season.least : undefined,
    priceDetail: !cost.ok ? (
      sayWhy(agency, place, search, cost, today)
    ) : season ? (
      <>
        {!isOne && (
          <span className="block text-2xl leading-9 font-semibold text-foreground tabular-nums">
            {sayRange(agency, season)}
          </span>
        )}
        {saySeason(season, search, place)}
      </>
    ) : (
      stay && sayStay(stay, [place])
    ),
  };
}
