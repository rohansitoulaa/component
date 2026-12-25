import type { Metadata } from "next";
import { NotesPage } from "../../../../components/app/notes-page";
import { api } from "../../../../lib/data/index";
import { readQuery } from "../../../../lib/query";

export const metadata: Metadata = { title: "All notes" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Page({ searchParams }: Props) {
  const query = readQuery(await searchParams);
  return <NotesPage result={await api.getNotes(query)} />;
}
