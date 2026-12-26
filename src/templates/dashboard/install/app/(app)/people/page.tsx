import type { Metadata } from "next";
import { PeoplePage } from "../../../components/app/people-page";
import { api } from "../../../lib/data/index";

export const metadata: Metadata = { title: "Who’s on" };

export default async function Page() {
  return <PeoplePage result={await api.getPeople()} />;
}
