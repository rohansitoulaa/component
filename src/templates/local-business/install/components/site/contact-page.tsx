import type { Business } from "../../lib/business-type";
import type { RequestAnswer } from "@/templates/shared/lib/post-form";
import { getClock } from "@/templates/shared/lib/site";
import { AnswerStrip } from "@/templates/shared/components/site/answer-strip";
import { getAbout } from "../../lib/request-href";
import { RequestForm } from "./request-form";
import { SiteFrame } from "./site-frame";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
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
  const clock = getClock(business);

  return (
    <SiteFrame business={business} current="contact">
      <AnswerStrip
        clock={clock}
        answers={answers}
        phone={phone}
        email={email}
        tone="dark"
      />
      <RequestForm
        words={copy.contact}
        subjects={business.services.map((service) => ({
          slug: service.slug,
          about: getAbout(service),
        }))}
        owner={business.owner}
        clock={clock}
        saysWhen={business.ringBack !== "none"}
        area={{ yard: area.yard, places: area.places }}
        map={
          area.map === "drawing" ? (
            <TownMap town={address.town} places={area.places} />
          ) : area.map === undefined ? undefined : (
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
