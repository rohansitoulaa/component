import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewNotePage } from "../../../../components/app/note-form";
import { api, has } from "../../../../lib/data/index";
import { texts } from "../../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.new };

type Props = { searchParams: Promise<{ to?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  if (!has.addNote) notFound();
  const [people, { to }] = await Promise.all([
    // Without them it is for everybody.
    has.getPeople ? api.getPeople() : ({ ok: true, data: [] } as const),
    searchParams,
  ]);
  return (
    <NewNotePage
      result={
        people.ok
          ? // Only what the form shows goes to the browser.
            {
              ok: true,
              data: people.data.map(({ id, name }) => ({ id, name })),
            }
          : people
      }
      forWhom={typeof to === "string" ? to : undefined}
    />
  );
}
