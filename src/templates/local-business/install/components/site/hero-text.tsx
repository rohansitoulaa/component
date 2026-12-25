import { HoursLine } from "@/templates/shared/components/site/hours-line";
import { getClock } from "@/templates/shared/lib/site";
import type { Business } from "../../lib/business-type";

/** What stands over the buttons. On a phone the header has no room for who answers. */
export function HeroText({
  business,
  text,
}: {
  business: Business;
  text: string;
}) {
  return (
    <>
      {text}
      <HoursLine
        clock={getClock(business)}
        hoursLabel={business.hoursLabel}
        answers={business.answers}
        className="mt-4 font-semibold md:hidden"
      />
    </>
  );
}
