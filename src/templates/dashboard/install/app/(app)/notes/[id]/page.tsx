import type { Metadata } from "next";
import { NotePage } from "../../../../components/app/note-page";
import { api } from "../../../../lib/data/index";
import { texts } from "../../../../lib/texts";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await api.getNote(id);
  return { title: result.ok ? result.data.note.title : texts.pages.one };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <NotePage result={await api.getNote(id)} />;
}
