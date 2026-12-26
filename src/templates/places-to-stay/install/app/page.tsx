import { FailedPage } from "../components/site/failed-page";
import { HomePage } from "../components/site/home-page";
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
  const { today, search, slugs } = await readPage(searchParams);
  const page = await api.getPlaces(search);
  if (!page.ok) return <FailedPage agency={agency} current="houses" />;
  return (
    <HomePage agency={agency} today={today} page={page.data} kept={slugs} />
  );
}
