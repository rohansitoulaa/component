import type { Metadata } from "next";
import { WeekPage } from "../../../components/app/week-page";
import { api } from "../../../lib/data/index";
import { readWeek } from "../../../lib/query";

export const metadata: Metadata = { title: "The week" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Page({ searchParams }: Props) {
  const monday = readWeek(await searchParams);
  return <WeekPage result={await api.getWeek(monday)} />;
}
