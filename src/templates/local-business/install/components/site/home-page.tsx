import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { HeroHeadline } from "@/library/hero-headline/hero-headline";
import { HeroSplit } from "@/library/hero-split/hero-split";
import { Steps } from "@/library/steps/steps";
import { Testimonials } from "@/library/testimonials/testimonials";
import type { Business, Look } from "../../lib/business-type";
import type { Review } from "@/templates/shared/lib/site-type";
import { getClock, getReviews } from "@/templates/shared/lib/site";
import { AnswerStrip } from "@/templates/shared/components/site/answer-strip";
import { HeroText } from "./hero-text";
import { getSecond } from "../../lib/request-href";
import { SiteFrame } from "./site-frame";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { toSpotted } from "./spotted";

export function HomePage({
  business,
  demoReviews,
}: {
  business: Business;
  /** Only for Magpie's preview, which is a production build too. */
  demoReviews?: Review[];
}) {
  const { answers, phone, email, photos, look, copy } = business;
  const spotted = business.services.filter(({ onHome }) => onHome);
  const reviews = demoReviews ?? getReviews(business);

  const hero = {
    title: copy.home.title,
    description: <HeroText business={business} text={copy.home.description} />,
    actions: [
      { label: copy.call.replace("{phone}", phone.label), href: phone.href },
      getSecond(business),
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
        className={cn(
          "bg-background",
          // Of an odd number the first gets a row, so the last isn't alone.
          spotted.length % 2 === 1 && "lg:[&_ul>li:first-child]:col-span-2",
        )}
        title={copy.home.spottedTitle}
        items={spotted.map((service) => toSpotted(business, service))}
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
        clock={getClock(business)}
        answers={answers}
        phone={phone}
        email={email}
        // At the end it would run into a dark footer, and between two others it
        // has to stand apart from the muted steps.
        tone={look.homeOrder.at(-1) === "answer" ? "muted" : "dark"}
      />
    ),
  };

  return (
    <SiteFrame business={business}>
      {look.hero === "split" ? (
        <HeroSplit
          {...hero}
          phoneShape="4:3"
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
