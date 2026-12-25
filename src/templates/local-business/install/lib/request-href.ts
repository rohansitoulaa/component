import { to } from "@/templates/shared/lib/site";
import type { Business, Service } from "./business-type";

/** What the visitor would say it is about: "Metal roof". */
export function getAbout({ about, seen, name }: Service) {
  return about ?? seen ?? name;
}

/** The form, which says what was picked. */
export function getRequestHref(
  business: Pick<Business, "base">,
  service?: Service,
  place: "photo" | "request" = "request",
) {
  const about = service ? `?about=${service.slug}` : "";
  return to(business, `/contact${about}#${place}`);
}

/** The button beside the number, in the hero and on the bar of a phone. */
export function getSecond(
  business: Pick<Business, "base" | "copy">,
  service?: Service,
) {
  const { label, to: target } = business.copy.second;
  const href =
    target === "photo"
      ? getRequestHref(business, service, "photo")
      : target === "form"
        ? getRequestHref(business, service)
        : to(business, target as `/${string}`);
  return { label, href };
}
