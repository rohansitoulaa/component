import type { Agency, OwnPage } from "./agency-type";

/** The pages beside the houses, in the order of the menu. */
export const getOwnPages = ({ pages }: Pick<Agency, "pages">): OwnPage[] =>
  [pages.around, pages.people].flatMap((page) => page ?? []);

export const findPage = (agency: Pick<Agency, "pages">, path: string) =>
  getOwnPages(agency).find((page) => page.path === path);
