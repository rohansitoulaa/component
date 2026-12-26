import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WeekPage } from "../../../components/app/week-page";
import { api, has } from "../../../lib/data/index";
import { readWeek } from "../../../lib/query";
import { texts } from "../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.week };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Page({ searchParams }: Props) {
  if (!has.getWeek) notFound();
  const monday = readWeek(await searchParams);
  return <WeekPage result={await api.getWeek(monday)} />;
}
