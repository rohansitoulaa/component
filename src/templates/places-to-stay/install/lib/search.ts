import { to } from "@/templates/shared/lib/site";
import { isDay, isStay } from "@/templates/shared/lib/nights";
import type { Search, Wish } from "./places-type";

/* The search stands in the address, so it can be sent to somebody. No name and
   no email is ever in it. */

/** More than any house takes, because "nobody has twelve beds" is an answer too. */
export const mostPeople = 30;
/** Who comes when nobody said. */
export const usualParty = { adults: 2, children: 0, dogs: 0 };
const mostDogs = 9;
const mostNights = 90;

/** What an address asks for. Anybody can write one, so what can't be right is
    dropped and the rest stays. */
export function readSearch(
  params: Record<string, string | string[] | undefined>,
  { today }: { today: string },
): Search {
  const get = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const getCount = (key: string, least: number, most: number) => {
    const text = get(key);
    const count = /^\d{1,4}$/.test(text) ? Number(text) : -1;
    return count >= least && count <= most ? count : undefined;
  };

  const [arrive, leave] = [get("arrive"), get("leave")];
  const hasNights = isStay(arrive, leave, today, mostNights);
  // The day to leave may still come. The stay can't be had any more.
  const isOver = isDay(arrive) && isDay(leave) && arrive < today;
  // Whether there is one by this name, only the houses know.
  const area = get("area").slice(0, 80);
  const bedrooms = getCount("bedrooms", 1, 20);
  const sort = get("sort");
  return {
    ...(hasNights && { arrive, leave }),
    ...(isOver && { isOver }),
    adults: getCount("adults", 1, mostPeople) ?? usualParty.adults,
    children: getCount("children", 0, mostPeople) ?? 0,
    dogs: getCount("dogs", 0, mostDogs) ?? 0,
    ...(area && { area }),
    ...(bedrooms && { bedrooms }),
    // Without nights one price is for three nights and another for seven.
    ...(sort === "price" && hasNights && { sort }),
    ...(sort === "beds" && { sort }),
    page: getCount("page", 1, 9999) ?? 1,
  };
}

/** The most houses to put side by side, and to ask for in one message. */
export const mostKept = 3;

/** The most that a page still names when it leaves some out. */
export const mostNamed = 12;

/** The houses in an address, by their slugs: "?places=a,b" or, from a form with
    checkboxes, "?places=a&places=b". Such a form can't stop anybody at three. */
export function readPlaces(
  value: string | string[] | undefined,
  most = mostKept,
) {
  const slugs = [value ?? []]
    .flat()
    .flatMap((part) => part.split(","))
    .filter((slug) => /^[a-z\d][a-z\d-]{0,79}$/.test(slug));
  return [...new Set(slugs)].slice(0, most);
}

/** Whether somebody wants the list, and not the first page of a large site. */
export const isAsked = (search: Search) => toQuery(search) !== "";

/** The same search as an address, without what goes without saying. */
export function toQuery(
  search: Wish & Partial<Search>,
  places: readonly string[] = [],
) {
  const { arrive, leave, adults, children, dogs } = search;
  const { area, bedrooms, sort, page = 1 } = search;
  const all = {
    places: places.join(",") || undefined,
    arrive,
    leave,
    adults: adults === usualParty.adults ? undefined : adults,
    children: children || undefined,
    dogs: dogs || undefined,
    area,
    bedrooms,
    sort,
    page: page > 1 ? page : undefined,
  };
  return new URLSearchParams(
    Object.entries(all).flatMap(([key, value]) =>
      value === undefined ? [] : [[key, String(value)]],
    ),
  )
    .toString()
    .replaceAll("%2C", ",");
}

/** A page of this site for the same people and nights. */
export function toHref(
  site: { base?: string },
  path: string,
  search?: Wish & Partial<Search>,
  places?: readonly string[],
) {
  const query = search && toQuery(search, places);
  return to(site, path) + (query ? `?${query}` : "");
}
