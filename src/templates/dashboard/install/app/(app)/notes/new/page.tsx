import type { Metadata } from "next";
import { NewNotePage } from "../../../../components/app/note-form";
import { api } from "../../../../lib/data/index";

export const metadata: Metadata = { title: "Leave a note" };

type Props = { searchParams: Promise<{ to?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const [people, { to }] = await Promise.all([api.getPeople(), searchParams]);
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
