import { Questions } from "@/library/questions/questions";
import { RoadList } from "@/library/road-list/road-list";
import { Story } from "@/library/story/story";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import type { OwnerWithHouses } from "../../lib/places-type";
import { fill } from "../../lib/words";
import { HomeEnd } from "./home-end";
import { SiteFrame } from "./site-frame";

export function ValleyPage({
  agency,
  owners,
}: {
  agency: Agency;
  owners: OwnerWithHouses[];
}) {
  const houses = owners.flatMap((owner) => owner.houses);
  /** The roads that something is on besides houses. */
  const areas = [...new Set(agency.onTheWay.map(({ area }) => area))];
  const { photos, copy } = agency;
  const { valley } = copy;
  return (
    <SiteFrame agency={agency} current="valley" hasBar>
      <Story
        headingLevel={1}
        title={valley.title}
        paragraphs={valley.paragraphs.map((text) =>
          fill(text, { houses: houses.length }),
        )}
        lead
        image={
          <SitePhoto
            first
            photo={photos.valley}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        }
      />
      {areas.map((area) => (
        <RoadList
          key={area}
          size="small"
          className="bg-muted"
          title={
            areas.length > 1 ? `${valley.busTitle}, ${area}` : valley.busTitle
          }
          items={houses.flatMap(({ slug, name, road, ...house }) =>
            road && house.area === area
              ? {
                  id: slug,
                  at: road.minutesUp,
                  name,
                  href: to(agency, `/places/${slug}`),
                }
              : [],
          )}
          between={agency.onTheWay.flatMap(
            ({ minutesUp, name, more, ...stop }) =>
              stop.area === area
                ? {
                    at: minutesUp,
                    text: (
                      <>
                        <strong className="font-semibold text-foreground">
                          {name}.
                        </strong>{" "}
                        {more}
                      </>
                    ),
                  }
                : [],
          )}
          linkComponent={SiteLink}
        />
      ))}
      <Story
        headingLevel={2}
        title={valley.riverTitle}
        paragraphs={valley.river}
        imageSide="start"
        image={
          <SitePhoto
            photo={photos.river}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        }
      />
      <Questions
        headingLevel={2}
        title={valley.questionsTitle}
        items={valley.questions}
        firstOpen
        tone="muted"
      />
      <HomeEnd
        agency={agency}
        other={{ label: copy.nav.houses, href: to(agency, "/") }}
      />
    </SiteFrame>
  );
}
