import { Houses } from "../components/site/houses";
import { agency } from "../lib/agency";
import { api } from "../lib/data";
import { countHouses } from "../lib/owned";
import {
  getSearchMetadata,
  readPage,
  type PageSearch,
} from "../lib/page-search";
import { fill } from "../lib/words";

type Props = { searchParams: PageSearch };

export async function generateMetadata({ searchParams }: Props) {
  const owners = await api.getOwners();
  return getSearchMetadata(searchParams, {
    path: "/",
    title: `${agency.name}, ${agency.what.toLowerCase()}`,
    description: fill(agency.copy.home.metaDescription, {
      count: owners.ok ? countHouses(owners.data) : "The",
    }),
  });
}

export default async function Page({ searchParams }: Props) {
  return <Houses asked={await readPage(searchParams)} />;
}
