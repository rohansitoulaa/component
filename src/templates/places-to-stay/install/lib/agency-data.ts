import type { Agency } from "./agency-type";

/** What search engines read, on top of what every business has. There are no
    offers in it, because nobody told the site what is free. */
export const getAgencyData = ({ homePhoto }: Agency) => ({
  image: homePhoto?.src ?? "/opengraph-image",
});
