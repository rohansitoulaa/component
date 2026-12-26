import { notFound } from "next/navigation";
import { FailedPage } from "../../../components/site/failed-page";
import { GonePage } from "../../../components/site/gone-page";
import { PlacePage } from "../../../components/site/place-page";
import { agency } from "../../../lib/agency";
import { api } from "../../../lib/data";
import {
  getSearchMetadata,
  readPage,
  type PageSearch,
} from "../../../lib/page-search";

type Props = { params: Promise<{ slug: string }>; searchParams: PageSearch };

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const place = await api.getPlace(slug);
  if (!place.ok) {
    const gone = await api.getGone(slug);
    // It answers, but no search engine should show it.
    return gone.ok
      ? {
          title: `${gone.data.name} | ${agency.name}`,
          robots: { index: false },
        }
      : {};
  }
  const { name, line } = place.data;
  return getSearchMetadata(searchParams, {
    path: `/places/${slug}`,
    title: `${name} | ${agency.name}`,
    description: line,
  });
}

export default async function Page({ params, searchParams }: Props) {
  const [{ slug }, { today, search }] = await Promise.all([
    params,
    readPage(searchParams),
  ]);
  const [found, owners] = await Promise.all([
    api.getSome([slug], search),
    api.getOwners(),
  ]);
  if (!found.ok) return <FailedPage agency={agency} current="houses" />;
  const [offer] = found.data.places;
  if (!offer) {
    const gone = await api.getGone(slug);
    if (!gone.ok) notFound();
    return <GonePage agency={agency} search={search} gone={gone.data} />;
  }
  return (
    <PlacePage
      agency={agency}
      today={today}
      search={search}
      offer={offer}
      // The house is worth showing without its owner.
      owner={
        owners.ok
          ? owners.data.find((owner) => owner.slug === offer.place.owner)
          : undefined
      }
    />
  );
}
