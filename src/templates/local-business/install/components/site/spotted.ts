import type { FeatureGridItem } from "@/library/feature-grid/feature-grid";
import type { Business, Service } from "../../lib/business-type";
import { formatPrice, to } from "@/templates/shared/lib/site";
import { getRequestHref } from "../../lib/request-href";

/** Where to read about a service, or to ask when it has no page. */
export function getServiceHref(
  business: Pick<Business, "base">,
  service: Service,
) {
  const { slug, page } = service;
  return page
    ? to(business, `/services/${slug}`)
    : getRequestHref(business, service, "request");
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
