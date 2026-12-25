import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { Story } from "@/library/story/story";
import type { Business } from "../../lib/business-type";
import { SiteFrame } from "./site-frame";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";

export function AboutPage({ business }: { business: Business }) {
  const { people, photos, copy } = business;
  const { title, paragraphs, refusalsTitle, refusals } = copy.about;

  return (
    <SiteFrame business={business} current="about">
      <Story
        headingLevel={1}
        title={title}
        paragraphs={paragraphs}
        list={people.map(({ name, role }) => ({ name, text: role }))}
        image={
          <SitePhoto
            first
            photo={photos.about}
            sizes="(min-width: 768px) 45vw, 100vw"
          />
        }
      />
      <FeatureGrid
        title={refusalsTitle}
        columns={3}
        items={refusals.map(({ title, text }) => ({
          title,
          description: text,
        }))}
      />
    </SiteFrame>
  );
}
