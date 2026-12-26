import "server-only";
import type { Metadata } from "next";
import { getToday } from "@/templates/shared/lib/nights";
import { getMetadata } from "@/templates/shared/lib/site";
import { agency } from "./agency";
import { mostNamed, readPlaces, readSearch } from "./search";

export type PageSearch = Promise<Record<string, string | string[] | undefined>>;

/** What the address asks for, on the day it is at the houses. */
export async function readPage(searchParams: PageSearch) {
  const params = await searchParams;
  const today = getToday(agency);
  return {
    today,
    search: readSearch(params, { today }),
    /** Up to twelve. A page that shows three says which ones it leaves out. */
    slugs: readPlaces(params.places, mostNamed),
  };
}

/** Search engines get a page once. With nights in its address it is another
    one every day, so that one only points to it. */
export async function getSearchMetadata(
  searchParams: PageSearch,
  page: Parameters<typeof getMetadata>[1],
): Promise<Metadata> {
  const isAsked = Object.keys(await searchParams).length > 0;
  return {
    ...getMetadata(agency, page),
    ...(isAsked && { robots: { index: false } }),
  };
}
