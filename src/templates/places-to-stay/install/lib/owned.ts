import type { OwnerWithHouses } from "./places-type";

/** Those with a page of their own. One house is no list, and the houses of
    somebody who owns all of them are the first page already. */
export const getOwnersWithPage = (owners: OwnerWithHouses[]) =>
  owners.length > 1 ? owners.filter(({ houses }) => houses.length > 1) : [];

export const countHouses = (owners: OwnerWithHouses[]) =>
  owners.reduce((sum, { houses }) => sum + houses.length, 0);
