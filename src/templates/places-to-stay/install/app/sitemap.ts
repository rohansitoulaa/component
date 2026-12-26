import { getSitemap } from "@/templates/shared/lib/launch";
import { agency } from "../lib/agency";
import { api } from "../lib/data";
import { getPages } from "../lib/pages";

export default async function sitemap() {
  const owners = await api.getOwners();
  return getSitemap(
    agency,
    getPages(agency, owners.ok ? owners.data : []).map(({ path }) => path),
  );
}
