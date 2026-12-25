import { business } from "../lib/business";
import { getSitemap } from "../lib/launch";
import { getPages } from "../lib/pages";

export default function sitemap() {
  return getSitemap(
    business,
    getPages(business).map(({ path }) => path),
  );
}
