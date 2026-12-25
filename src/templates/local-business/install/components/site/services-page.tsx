import { PriceList } from "@/library/price-list/price-list";
import { Steps } from "@/library/steps/steps";
import type { Business } from "../../lib/business-type";
import { getClock } from "@/templates/shared/lib/site";
import { AnswerStrip } from "@/templates/shared/components/site/answer-strip";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { getServiceHref } from "./spotted";

export function ServicesPage({ business }: { business: Business }) {
  const { services, photos, answers, phone, email } = business;
  const { title, intro, groupNotes, processTitle, process } =
    business.copy.services;
  const groups = [...new Set(services.map(({ group }) => group))];

  return (
    <SiteFrame business={business} current="services">
      <PriceList
        headingLevel={1}
        title={title}
        description={intro}
        currency={business.currency}
        locale={business.locale}
        groups={groups.map((group) => ({
          title: group,
          note: groupNotes?.[group],
          items: services
            .filter((service) => service.group === group)
            .map((service) => ({
              name: service.name,
              text: service.listText ?? service.summary,
              price: service.price.amount,
              from: service.price.from,
              detail: service.time,
              href: getServiceHref(business, service),
            })),
        }))}
        linkComponent={SiteLink}
      />
      <Steps
        tone="muted"
        marker="number"
        title={processTitle}
        items={process}
        image={
          <SitePhoto
            photo={photos.process}
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        }
      />
      <AnswerStrip
        clock={getClock(business)}
        answers={answers}
        phone={phone}
        email={email}
        tone="dark"
      />
    </SiteFrame>
  );
}
