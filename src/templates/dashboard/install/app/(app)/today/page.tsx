import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TodayPage } from "../../../components/app/today-page";
import { api, has } from "../../../lib/data/index";
import { texts } from "../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.today };

export default async function Page() {
  if (!has.getToday) notFound();
  return <TodayPage result={await api.getToday()} />;
}
