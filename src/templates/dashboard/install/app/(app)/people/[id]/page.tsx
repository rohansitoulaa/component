import type { Metadata } from "next";
import { PersonPage } from "../../../../components/app/person-page";
import { api } from "../../../../lib/data/index";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await api.getPerson(id);
  return { title: result.ok ? result.data.person.name : "Who’s on" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <PersonPage result={await api.getPerson(id)} />;
}
