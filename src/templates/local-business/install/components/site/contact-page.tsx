import type { Business } from "../../lib/business-type";
import type { RequestAnswer } from "../../lib/send-request";
import { AnswerStrip } from "./answer-strip";
import { RequestForm } from "./request-form";
import { SiteFrame } from "./site-frame";
import { SitePhoto } from "./site-photo";
import { TownMap } from "./town-map";

export function ContactPage({
  business,
  onSend,
  action,
}: {
  business: Business;
  /** Sends the form, and says whether somebody will read it. */
  onSend: (form: FormData) => Promise<RequestAnswer>;
  /** Takes the form where scripts are off, or not there yet. */
  action?: string;
}) {
  const { answers, area, address, phone, email, copy } = business;
  const { hours, timeZone, locale } = business;
  const opening = { hours, timeZone, locale };

  return (
    <SiteFrame business={business} current="contact">
      <AnswerStrip
        opening={opening}
        answers={answers}
        phone={phone}
        email={email}
        tone="dark"
      />
      <RequestForm
        words={copy.contact}
        owner={business.owner}
        opening={opening}
        area={{ yard: area.yard, places: area.places }}
        map={
          area.map === "drawing" ? (
            <TownMap town={address.town} places={area.places} />
          ) : (
            <SitePhoto
              photo={area.map}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          )
        }
        phone={phone}
        email={email}
        address={address}
        hoursLabel={business.hoursLabel}
        privacyHref={business.privacyHref}
        onSend={onSend}
        action={action}
      />
    </SiteFrame>
  );
}
