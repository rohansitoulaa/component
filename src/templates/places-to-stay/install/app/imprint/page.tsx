import type { Metadata } from "next";
import { LegalPage } from "../../components/site/legal-page";
import { agency } from "../../lib/agency";

const page = agency.legal.imprint;

export const metadata: Metadata = {
  title: `${page.title} | ${agency.name}`,
  alternates: { canonical: "/imprint" },
};

export default function Page() {
  return <LegalPage agency={agency} page={page} />;
}
