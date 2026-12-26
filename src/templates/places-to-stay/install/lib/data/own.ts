import type { Api } from "./api";

/** Stands where a function isn't written yet. The page then says that the
    houses didn't come through, and never shows those of the example. */
async function notBuilt() {
  return { ok: false, problem: "failed" } as const;
}

/**
 * The houses of an agency with a system of its own. Replace one `notBuilt`
 * after the other, then set `data` to "own" in the site's file.
 *
 * Every price comes from `getOffer` in lib/cost.ts, or the list and the page of
 * a house can differ. An error becomes `{ ok: false, problem: "failed" }`, and
 * each call to the system has a time limit.
 */
export const own: Api = {
  getPlaces: notBuilt,
  getPlace: notBuilt,
  getGone: notBuilt,
  getSome: notBuilt,
  getOwners: notBuilt,
};
