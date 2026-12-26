import { notFound } from "next/navigation";
import { getToday } from "@/templates/shared/lib/nights";
import { getMetadata } from "@/templates/shared/lib/site";
import { FailedPage } from "../../../components/site/failed-page";
import { OwnerPage } from "../../../components/site/owner-page";
import { agency } from "../../../lib/agency";
import { api } from "../../../lib/data";
import { getOwnersWithPage } from "../../../lib/owned";
import { usualParty } from "../../../lib/search";
import { fill } from "../../../lib/words";

type Props = { params: Promise<{ slug: string }> };

async function getOwner(slug: string) {
  const owners = await api.getOwners();
  if (!owners.ok) return owners;
  const owner = getOwnersWithPage(owners.data).find((one) => one.slug === slug);
  return owner
    ? { ok: true as const, data: owner }
    : { ok: false as const, problem: "not-found" as const };
}

export async function generateStaticParams() {
  const owners = await api.getOwners();
  return owners.ok
    ? getOwnersWithPage(owners.data).map(({ slug }) => ({ slug }))
    : [];
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const owner = await getOwner(slug);
  if (!owner.ok) return {};
  const { name, houses } = owner.data;
  return getMetadata(agency, {
    path: `/owners/${slug}`,
    title: `${name} | ${agency.name}`,
    description: fill(agency.copy.owner.metaDescription, {
      name,
      count: houses.length,
    }),
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const owner = await getOwner(slug);
  if (!owner.ok && owner.problem === "not-found") notFound();
  const houses =
    owner.ok &&
    (await api.getSome(
      owner.data.houses.map(({ slug }) => slug),
      usualParty,
    ));
  if (!owner.ok || !houses || !houses.ok) {
    return <FailedPage agency={agency} current={agency.pages.people?.path} />;
  }
  return (
    <OwnerPage
      agency={agency}
      today={getToday(agency)}
      owner={owner.data}
      houses={houses.data.places}
    />
  );
}
