import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { HeroSplit } from "@/library/hero-split/hero-split";
import { Questions } from "@/library/questions/questions";
import { Steps } from "@/library/steps/steps";
import { Testimonials } from "@/library/testimonials/testimonials";
import type { Business, Service } from "../../lib/business-type";
import { formatPrice, getReviews, to } from "../../lib/site";
import type { Review } from "../../lib/site-type";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "./site-link";
import { SitePhoto } from "./site-photo";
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
  const others = services.filter(
    (other) => other.onHome && other.slug !== slug,
  );

  return (
    // On a phone the photo comes first, so the number may be below it.
    <SiteFrame business={business} callAfter={0}>
      <HeroSplit
        title={seen ?? name}
        description={page.intro}
        actions={[
          {
            label: copy.call.replace("{phone}", phone.label),
            href: phone.href,
          },
          { label: copy.sendPhoto, href: to(business, "/contact") },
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
          imageSide={business.look.reviewSide}
          items={[
            {
              quote: review.quote,
              name: review.name,
              detail: review.detail,
              image: review.photo && (
                <SitePhoto
                  photo={review.photo}
                  sizes="(min-width: 1024px) 80vw, 100vw"
                />
              ),
            },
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
