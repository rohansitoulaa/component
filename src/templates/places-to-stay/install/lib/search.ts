import { isDay, isStay } from "@/templates/shared/lib/nights";
import type { Search } from "./places-type";

/* The search stands in the address, so it can be sent to somebody. No name and
   no email is ever in it. */

/** More than any house takes, because "nobody has twelve beds" is an answer too. */
const mostPeople = 30;
const mostDogs = 9;
const mostNights = 90;

/** What an address asks for. Anybody can write one, so what can't be right is
    dropped and the rest stays. */
export function readSearch(
  params: Record<string, string | string[] | undefined>,
  { today, areas }: { today: string; areas: readonly string[] },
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
  const area = areas.find((one) => one === get("area"));
  const bedrooms = getCount("bedrooms", 1, 20);
  const sort = get("sort");
  return {
    ...(hasNights && { arrive, leave }),
    ...(isOver && { isOver }),
    adults: getCount("adults", 1, mostPeople) ?? 2,
    children: getCount("children", 0, mostPeople) ?? 0,
    dogs: getCount("dogs", 0, mostDogs) ?? 0,
    ...(area && { area }),
    ...(bedrooms && { bedrooms }),
    // Without nights each "from" is for other nights, so no order of prices.
    ...(sort === "price" && hasNights && { sort }),
    ...(sort === "beds" && { sort }),
    page: getCount("page", 1, 9999) ?? 1,
  };
}

/** The same search as an address, without what goes without saying. */
export function toQuery(search: Search) {
  const { arrive, leave, adults, children, dogs } = search;
  const { area, bedrooms, sort, page } = search;
  const all = {
    arrive,
    leave,
    adults,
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
  ).toString();
}
