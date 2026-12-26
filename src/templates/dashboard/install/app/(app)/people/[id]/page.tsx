import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PersonPage } from "../../../../components/app/person-page";
import { api, has } from "../../../../lib/data/index";
import { texts } from "../../../../lib/texts";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await api.getPerson(id);
  return { title: result.ok ? result.data.person.name : texts.pages.people };
}

export default async function Page({ params }: Props) {
  if (!has.getPerson) notFound();
  const { id } = await params;
  return <PersonPage result={await api.getPerson(id)} />;
}
