import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { Questions } from "@/library/questions/questions";
import { Story } from "@/library/story/story";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { countHouses, hasOwnPage } from "../../lib/owned";
import type { OwnerWithHouses } from "../../lib/places-type";
import { fill } from "../../lib/words";
import { SiteFrame } from "./site-frame";

export function KeysPage({
  agency,
  owners,
}: {
  agency: Agency;
  owners: OwnerWithHouses[];
}) {
  const { keys } = agency.copy;
  const counts = { owners: owners.length, houses: countHouses(owners) };
  return (
    <SiteFrame agency={agency} current="keys" hasBar>
      <Story
        headingLevel={1}
        title={fill(keys.title, counts)}
        paragraphs={keys.paragraphs.map((text) => fill(text, counts))}
        lead
        image={
          <SitePhoto
            first
            photo={agency.photos.keys}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        }
      />
      <Questions
        headingLevel={2}
        title={keys.questionsTitle}
        items={keys.questions}
        firstOpen
        tone="muted"
      />
      <FeatureGrid
        className="bg-background"
        headingLevel={2}
        title={fill(keys.ownersTitle, counts)}
        items={owners.map((owner) => ({
          title: owner.name,
          description: owner.line,
          detail: owner.houses.map(({ name }) => name).join(", "),
          href: hasOwnPage(owner)
            ? to(agency, `/owners/${owner.slug}`)
            : undefined,
        }))}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
