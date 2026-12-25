import { HeaderSimple } from "@/library/header-simple/header-simple";
import { HoursLine } from "@/templates/shared/components/site/hours-line";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Business } from "../../lib/business-type";

export function SiteHeader({
  business,
  links,
}: {
  business: Business;
  links: { label: string; href: string; current: boolean }[];
}) {
  const { name, phone, hoursLabel, answers, look } = business;

  return (
    <HeaderSimple
      logo={name}
      homeHref={to(business, "/")}
      links={links}
      linksAlign={look.linksAlign}
      phone={phone}
      linkComponent={SiteLink}
      // On a phone it scrolls away, and the call bar takes over.
      className="max-lg:relative"
      hoursLabel={
        <HoursLine
          clock={getClock(business)}
          hoursLabel={hoursLabel}
          answers={answers}
          isTight
          className="lg:justify-items-end"
        />
      }
    />
  );
}
