import type { Metadata } from "next";
import { LegalPage } from "../../components/site/legal-page";
import { agency } from "../../lib/agency";

const page = agency.legal.privacy;

export const metadata: Metadata = {
  title: `${page.title} | ${agency.name}`,
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <LegalPage agency={agency} page={page} />;
}
