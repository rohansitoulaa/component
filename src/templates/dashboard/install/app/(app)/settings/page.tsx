import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SettingsPage } from "../../../components/app/settings-page";
import { api, has } from "../../../lib/data/index";
import { texts } from "../../../lib/texts";

export const metadata: Metadata = { title: texts.pages.settings };

export default async function Page() {
  if (!has.getSettings) notFound();
  return <SettingsPage result={await api.getSettings()} />;
}
