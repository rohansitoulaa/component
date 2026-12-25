import { HeroHeadline } from "@/library/hero-headline/hero-headline";
import type { Business } from "../../lib/business-type";
import { to } from "../../lib/site";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "./site-link";

export function NotFoundPage({ business }: { business: Business }) {
  const { notFound, nav } = business.copy;

  return (
    <SiteFrame business={business}>
      <HeroHeadline
        title={notFound.title}
        description={notFound.text}
        actions={[
          { label: notFound.home, href: to(business, "/") },
          { label: nav.services, href: to(business, "/services") },
        ]}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
