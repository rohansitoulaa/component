import { to } from "@/templates/shared/lib/site";
import type { Business, Service } from "./business-type";

/** What the visitor would say it is about: "Metal roof". */
export function getAbout({ about, seen, name }: Service) {
  return about ?? seen ?? name;
}

/** The form with the photo first, or with what was picked in the price list. */
export function getRequestHref(
  business: Pick<Business, "base">,
  service?: Service,
  place: "photo" | "request" = "photo",
) {
  const about = service ? `?about=${service.slug}` : "";
  return to(business, `/contact${about}#${place}`);
}
