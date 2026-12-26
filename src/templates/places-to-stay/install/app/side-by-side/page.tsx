import type { Metadata } from "next";
import { FailedPage } from "../../components/site/failed-page";
import { SidePage } from "../../components/site/side-page";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { readPage, type PageSearch } from "../../lib/page-search";

export const metadata: Metadata = {
  title: `${agency.copy.side.title} | ${agency.name}`,
  robots: { index: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: PageSearch;
}) {
  const { today, search, slugs } = await readPage(searchParams);
  const found = await api.getSome(slugs, search);
  if (!found.ok) return <FailedPage agency={agency} />;
  return (
    <SidePage agency={agency} today={today} search={search} {...found.data} />
  );
}
