import type { Metadata } from "next";
import { NotFoundPage } from "../components/site/not-found-page";
import { business } from "../lib/business";

export const metadata: Metadata = {
  title: `${business.copy.notFound.title} | ${business.name}`,
};

export default function Page() {
  return <NotFoundPage business={business} />;
}
