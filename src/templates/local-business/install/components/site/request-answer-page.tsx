import { ContactStrip } from "@/library/contact-strip/contact-strip";
import type { Business } from "../../lib/business-type";
import { SiteFrame } from "./site-frame";

/** Where the form leads without scripts. With them, the answer is in the form. */
export function RequestAnswerPage({
  business,
  sent,
}: {
  business: Business;
  sent: boolean;
}) {
  return (
    <SiteFrame business={business} current="contact">
      <ContactStrip
        headingLevel={1}
        shifts={[]}
        now="00:00"
        fallback={
          sent
            ? `${business.owner} has your number and will ring you.`
            : "That didn’t send. Ring this number instead."
        }
        phone={business.phone}
        email={business.email}
        tone="muted"
      />
    </SiteFrame>
  );
}
