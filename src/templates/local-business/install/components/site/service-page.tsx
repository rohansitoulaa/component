import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { HeroSplit } from "@/library/hero-split/hero-split";
import { Questions } from "@/library/questions/questions";
import { Steps } from "@/library/steps/steps";
import { Testimonials } from "@/library/testimonials/testimonials";
import type { Business, Service } from "../../lib/business-type";
import { formatPrice, getReviews, to } from "@/templates/shared/lib/site";
import type { Review } from "@/templates/shared/lib/site-type";
import { HeroText } from "./hero-text";
import { getSecond } from "../../lib/request-href";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { toSpotted } from "./spotted";

export type ServiceWithPage = Service & { page: NonNullable<Service["page"]> };

/** The services that have a page of their own. */
export function getServicePages({ services }: Pick<Business, "services">) {
  return services.filter((service): service is ServiceWithPage =>
    Boolean(service.page),
  );
}

export function ServicePage({
  business,
  service,
  demoReviews,
}: {
  business: Business;
  service: ServiceWithPage;
  /** Only for Magpie's preview, which is a production build too. */
  demoReviews?: Review[];
}) {
  const { phone, services, copy } = business;
  const { slug, name, seen, price, page } = service;
  const review = (demoReviews ?? getReviews(business)).find(
    (review) => review.service === slug,
  );
  // The next three, which fill a row. After the last comes the first.
  const onHome = services.filter((other) => other.onHome || other === service);
  const place = onHome.indexOf(service);
  const next = [...onHome.slice(place + 1), ...onHome.slice(0, place)];
  const others = onHome.filter((other) => next.slice(0, 3).includes(other));

  return (
    <SiteFrame business={business} service={service}>
      <HeroSplit
        title={seen ?? name}
        description={<HeroText business={business} text={page.intro} />}
        actions={[
          {
            label: copy.call.replace("{phone}", phone.label),
            href: phone.href,
          },
          getSecond(business, service),
        ]}
        image={
          <SitePhoto
            first
            photo={page.photo}
            sizes="(min-width: 768px) 60vw, 100vw"
          />
        }
        tag={{
          label: page.tag ?? name,
          price: formatPrice(business, price),
          href: to(business, "/services"),
        }}
        phoneShape="4:3"
        linkComponent={SiteLink}
      />
      <Steps
        tone="muted"
        marker={page.steps.every(({ when }) => when) ? "time" : "number"}
        title={page.stepsTitle}
        items={page.steps}
      />
      {review && (
        <Testimonials
          title={copy.home.reviewsTitle}
          // Without its photo, which is on the home page.
          items={[
            { quote: review.quote, name: review.name, detail: review.detail },
          ]}
        />
      )}
      <Questions title={copy.service.questionsTitle} items={page.questions} />
      {others.length > 0 && (
        <FeatureGrid
          title={copy.service.othersTitle}
          columns={3}
          items={others.map((other) => toSpotted(business, other))}
          linkComponent={SiteLink}
        />
      )}
    </SiteFrame>
  );
}
