import { ServicesPage } from "../../components/site/services-page";
import { business } from "../../lib/business";
import { getMetadata } from "@/templates/shared/lib/site";

const { metaTitle, metaDescription } = business.copy.services;

export const metadata = getMetadata(business, {
  path: "/services",
  title: `${metaTitle} | ${business.name}`,
  description: metaDescription,
});

export default function Page() {
  return <ServicesPage business={business} />;
}
