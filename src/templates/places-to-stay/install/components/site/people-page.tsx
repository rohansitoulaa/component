import { FeatureGrid } from "@/library/feature-grid/feature-grid";
import { Questions } from "@/library/questions/questions";
import { Story } from "@/library/story/story";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { countHouses, getOwnersWithPage } from "../../lib/owned";
import type { OwnerWithHouses } from "../../lib/places-type";
import { fill } from "../../lib/words";
import { SiteFrame } from "./site-frame";

export function PeoplePage({
  agency,
  owners,
}: {
  agency: Agency;
  owners: OwnerWithHouses[];
}) {
  const { people } = agency.pages;
  if (!people) return null;
  const withPage = getOwnersWithPage(owners);
  const counts = { owners: owners.length, houses: countHouses(owners) };
  return (
    <SiteFrame agency={agency} current={people.path} hasBar>
      <Story
        headingLevel={1}
        title={fill(people.title, counts)}
        paragraphs={people.paragraphs.map((text) => fill(text, counts))}
        lead
        image={
          people.photo && (
            <SitePhoto
              first
              photo={people.photo}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          )
        }
      />
      {people.questions.length > 0 && (
        <Questions
          headingLevel={2}
          title={people.questionsTitle}
          items={people.questions}
          firstOpen
          tone="muted"
        />
      )}
      {/* One owner of everything is who the page is about already. */}
      {owners.length > 1 && (
        <FeatureGrid
          className="bg-background"
          headingLevel={2}
          title={fill(people.ownersTitle, counts)}
          items={owners.map((owner) => ({
            title: owner.name,
            description: owner.line,
            detail: owner.houses.map(({ name }) => name).join(", "),
            href: withPage.includes(owner)
              ? to(agency, `/owners/${owner.slug}`)
              : undefined,
          }))}
          linkComponent={SiteLink}
        />
      )}
    </SiteFrame>
  );
}
