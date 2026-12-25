import { getSitemap } from "@/templates/shared/lib/launch";
import { hotel } from "../lib/hotel";
import { getPages } from "../lib/pages";

export default function sitemap() {
  return getSitemap(
    hotel,
    getPages(hotel).map(({ path }) => path),
  );
}
