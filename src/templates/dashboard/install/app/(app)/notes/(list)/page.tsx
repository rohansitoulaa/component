import type { Metadata } from "next";
import { NotesPage } from "../../../../components/app/notes-page";
import { api } from "../../../../lib/data/index";
import { readAddress } from "../../../../lib/query";
import { texts } from "../../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.list };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Page({ searchParams }: Props) {
  const query = readAddress(await searchParams);
  return <NotesPage result={await api.getNotes(query)} />;
}
