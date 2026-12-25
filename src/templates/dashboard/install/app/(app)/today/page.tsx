import type { Metadata } from "next";
import { TodayPage } from "../../../components/app/today-page";
import { api } from "../../../lib/data/index";

export const metadata: Metadata = { title: "Last night" };

export default async function Page() {
  return <TodayPage result={await api.getToday()} />;
}
