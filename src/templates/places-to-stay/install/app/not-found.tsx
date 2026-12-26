import type { Metadata } from "next";
import { NotFoundPage } from "../components/site/not-found-page";
import { agency } from "../lib/agency";

export const metadata: Metadata = {
  title: `${agency.copy.notFound.title} | ${agency.name}`,
};

export default function Page() {
  return <NotFoundPage agency={agency} />;
}
