import { notFound } from "next/navigation";
import { getMetadata } from "@/templates/shared/lib/site";
import { AroundPage } from "../../components/site/around-page";
import { FailedPage } from "../../components/site/failed-page";
import { PeoplePage } from "../../components/site/people-page";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { findPage, getOwnPages } from "../../lib/own-pages";

type Props = { params: Promise<{ page: string }> };

/** The pages that lib/agency.ts names, at the addresses it gives them. */
export const generateStaticParams = () =>
  getOwnPages(agency).map(({ path }) => ({ page: path.slice(1) }));

/** Every other address is a page that isn't there. */
export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const page = findPage(agency, `/${(await params).page}`);
  if (!page) return {};
  return getMetadata(agency, {
    path: page.path,
    title: `${page.metaTitle} | ${agency.name}`,
    description: page.metaDescription,
  });
}

export default async function Page({ params }: Props) {
  const page = findPage(agency, `/${(await params).page}`);
  if (!page) notFound();
  const owners = await api.getOwners();
  if (!owners.ok) return <FailedPage agency={agency} current={page.path} />;
  return page.path === agency.pages.around?.path ? (
    <AroundPage agency={agency} owners={owners.data} />
  ) : (
    <PeoplePage agency={agency} owners={owners.data} />
  );
}
