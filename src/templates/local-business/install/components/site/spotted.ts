import type { FeatureGridItem } from "@/library/feature-grid/feature-grid";
import type { Business, Service } from "../../lib/business-type";
import { formatPrice, to } from "../../lib/site";

/** Where to read about a service, or to ask when it has no page. */
export function getServiceHref(
  business: Pick<Business, "base">,
  { slug, page }: Service,
) {
  return to(business, page ? `/services/${slug}` : "/contact");
}

/** A service as what the customer sees at home, with its price. */
export function toSpotted(
  business: Pick<Business, "base" | "locale" | "currency">,
  service: Service,
): FeatureGridItem {
  const { name, seen, summary, price } = service;
  return {
    title: seen ?? name,
    description: summary,
    detail: [formatPrice(business, price), price.note]
      .filter(Boolean)
      .join(" "),
    href: getServiceHref(business, service),
  };
}
