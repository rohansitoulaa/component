import type { OwnerWithHouses } from "./places-type";

/** One house is no list. Its own page already says whose it is. */
export const hasOwnPage = ({ houses }: OwnerWithHouses) => houses.length > 1;

export const countHouses = (owners: OwnerWithHouses[]) =>
  owners.reduce((sum, { houses }) => sum + houses.length, 0);
