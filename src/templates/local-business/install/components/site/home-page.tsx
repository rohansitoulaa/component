import { Fragment, type ReactNode } from "react";
import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { HeroHeadline } from "@/library/hero-headline/hero-headline";
import { HeroSplit } from "@/library/hero-split/hero-split";
import { Steps } from "@/library/steps/steps";
import { Testimonials } from "@/library/testimonials/testimonials";
import type { Business, Look, Review } from "../../lib/business-type";
import { getPrice, getReviews, to } from "../../lib/site";
import { AnswerStrip } from "./answer-strip";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "./site-link";
import { SitePhoto } from "./site-photo";

export function HomePage({
  business,
  demoReviews,
}: {
  business: Business;
  /** Only for Magpie's preview, which is a production build too. */
  demoReviews?: Review[];
}) {
  const { answers, phone, email, photos, look, copy } = business;
  const { hours, timeZone, locale } = business;
  const reviews = demoReviews ?? getReviews(business);

  const hero = {
    title: copy.home.title,
    description: copy.home.description,
    actions: [
      { label: copy.call.replace("{phone}", phone.label), href: phone.href },
      { label: copy.sendPhoto, href: to(business, "/contact") },
    ],
    linkComponent: SiteLink,
  };

  const parts: Record<Look["homeOrder"][number], ReactNode> = {
    firstAid: (
      <Steps
        tone="muted"
        marker="number"
        title={copy.home.firstAid.title}
        description={copy.home.firstAid.text}
        items={copy.home.firstAid.steps}
      />
    ),
    spotted: (
      <FeatureGrid
        className="bg-background"
        title={copy.home.spottedTitle}
        items={business.services
          .filter(({ onHome }) => onHome)
          .map((service) => ({
            title: service.seen ?? service.name,
            description: service.summary,
            detail: getPrice(business, service),
            href: to(
              business,
              service.page ? `/services/${service.slug}` : "/contact",
            ),
          }))}
        image={
          <SitePhoto
            photo={photos.spotted}
            // It is wide and shown tall, so it needs more than its box.
            sizes="(min-width: 1440px) 750px, (min-width: 1024px) 60vw, (min-width: 768px) 125vw, 100vw"
          />
        }
        linkComponent={SiteLink}
      />
    ),
    reviews: reviews.length > 0 && (
      <Testimonials
        title={copy.home.reviewsTitle}
        imageSide={look.reviewSide}
        items={reviews.map(({ quote, name, detail, photo }) => ({
          quote,
          name,
          detail,
          image: photo && (
            <SitePhoto photo={photo} sizes="(min-width: 1024px) 80vw, 100vw" />
          ),
        }))}
      />
    ),
    answer: (
      <AnswerStrip
        opening={{ hours, timeZone, locale }}
        answers={answers}
        phone={phone}
        email={email}
        tone="muted"
      />
    ),
  };

  return (
    <SiteFrame business={business}>
      {look.hero === "split" ? (
        <HeroSplit
          {...hero}
          image={
            <SitePhoto
              first
              photo={photos.hero}
              sizes="(min-width: 768px) 60vw, 100vw"
            />
          }
        />
      ) : (
        <HeroHeadline
          {...hero}
          photoShape={look.photoShape}
          image={
            <SitePhoto
              first
              photo={photos.hero}
              sizes="(min-width: 1440px) 1280px, 100vw"
            />
          }
        />
      )}
      {look.homeOrder.map((part) => (
        <Fragment key={part}>{parts[part]}</Fragment>
      ))}
    </SiteFrame>
  );
}
