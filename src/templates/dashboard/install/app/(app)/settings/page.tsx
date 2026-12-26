import type { Metadata } from "next";
import { SettingsPage } from "../../../components/app/settings-page";
import { api } from "../../../lib/data/index";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  return <SettingsPage result={await api.getSettings()} />;
}
