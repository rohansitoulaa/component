import { HeroHeadline } from "@/library/hero-headline/hero-headline";
import type { Business } from "../../lib/business-type";
import { to } from "@/templates/shared/lib/site";
import { SiteFrame } from "./site-frame";
import { PhoneText } from "@/templates/shared/components/site/phone-text";
import { SiteLink } from "@/templates/shared/components/site/site-link";

export function NotFoundPage({ business }: { business: Business }) {
  const { notFound, nav } = business.copy;

  return (
    <SiteFrame business={business}>
      <HeroHeadline
        title={notFound.title}
        description={<PhoneText text={notFound.text} phone={business.phone} />}
        actions={[
          { label: notFound.home, href: to(business, "/") },
          { label: nav.services, href: to(business, "/services") },
        ]}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
