import { redirect } from "next/navigation";
import { Houses } from "../../components/site/houses";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { countHouses } from "../../lib/owned";
import {
  getSearchMetadata,
  readPage,
  type PageSearch,
} from "../../lib/page-search";
import { toHref } from "../../lib/search";
import { isLarge } from "../../lib/shape";
import { fill } from "../../lib/words";

type Props = { searchParams: PageSearch };

/** How many houses there are, if the data says so. */
async function getCount() {
  const owners = await api.getOwners();
  return owners.ok ? countHouses(owners.data) : undefined;
}

export async function generateMetadata({ searchParams }: Props) {
  const { areas } = agency.copy;
  const count = (await getCount()) ?? "The";
  return getSearchMetadata(searchParams, {
    path: "/places",
    title: `${fill(areas.all, { count })} | ${agency.name}`,
    description: fill(areas.metaDescription, { count }),
  });
}

/** The list of a large site. With up to sixty houses it is the first page. */
export default async function Page({ searchParams }: Props) {
  const asked = await readPage(searchParams);
  const count = await getCount();
  if (count !== undefined && !isLarge(count)) {
    redirect(toHref(agency, "/", asked.search, asked.slugs));
  }
  return <Houses asked={asked} isList />;
}
