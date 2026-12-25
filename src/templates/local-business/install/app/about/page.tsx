import { AboutPage } from "../../components/site/about-page";
import { business } from "../../lib/business";
import { getMetadata } from "@/templates/shared/lib/site";

const { metaTitle, metaDescription } = business.copy.about;

export const metadata = getMetadata(business, {
  path: "/about",
  title: `${metaTitle} | ${business.name}`,
  description: metaDescription,
});

export default function Page() {
  return <AboutPage business={business} />;
}
