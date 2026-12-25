import { RequestAnswer } from "@/templates/shared/components/site/request-answer";
import type { Business } from "../../lib/business-type";
import { SiteFrame } from "./site-frame";

export function RequestAnswerPage({
  business,
  sent,
}: {
  business: Business;
  sent: boolean;
}) {
  return (
    <SiteFrame business={business} current="contact">
      <RequestAnswer site={business} sent={sent} />
    </SiteFrame>
  );
}
