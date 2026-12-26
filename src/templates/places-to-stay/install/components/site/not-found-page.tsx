import { NotFound } from "@/library/not-found/not-found";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { SiteFrame } from "./site-frame";

export function NotFoundPage({ agency }: { agency: Agency }) {
  const { phone, copy } = agency;
  const { title, text, placesTitle, phoneText } = copy.notFound;
  return (
    <SiteFrame agency={agency}>
      <NotFound
        title={title}
        description={text}
        placesTitle={placesTitle}
        places={[
          { label: copy.nav.houses, href: to(agency, "/") },
          { label: copy.nav.valley, href: to(agency, "/valley") },
          { label: copy.nav.keys, href: to(agency, "/keys") },
        ]}
        phoneText={phoneText}
        phone={phone}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
