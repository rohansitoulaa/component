import { HomePage } from "../components/site/home-page";
import { business } from "../lib/business";
import { getMetadata } from "@/templates/shared/lib/site";

export const metadata = getMetadata(business, {
  path: "/",
  title: `${business.name} | ${business.what}`,
  description: business.copy.home.metaDescription,
});

export default function Page() {
  return <HomePage business={business} />;
}
