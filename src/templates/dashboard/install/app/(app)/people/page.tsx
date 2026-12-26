import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PeoplePage } from "../../../components/app/people-page";
import { api, has } from "../../../lib/data/index";
import { texts } from "../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.people };

export default async function Page() {
  if (!has.getPeople) notFound();
  return <PeoplePage result={await api.getPeople()} />;
}
