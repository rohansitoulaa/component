import { NotFound } from "@/library/not-found/not-found";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { getOwnPages } from "../../lib/own-pages";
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
          { label: copy.home.menu, href: to(agency, "/") },
          ...getOwnPages(agency).map(({ menu, path }) => ({
            label: menu,
            href: to(agency, path),
          })),
        ]}
        phoneText={phoneText}
        phone={phone}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
