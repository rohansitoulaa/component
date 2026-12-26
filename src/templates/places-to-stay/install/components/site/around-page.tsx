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

export function AroundPage({
  agency,
  owners,
}: {
  agency: Agency;
  owners: OwnerWithHouses[];
}) {
  const houses = owners.flatMap((owner) => owner.houses);
  /** The roads that something is on besides houses. */
  const areas = [...new Set(agency.onTheWay.map(({ area }) => area))];
  const { around } = agency.pages;
  if (!around) return null;
  const { stopsTitle, second } = around;
  return (
    <SiteFrame agency={agency} current={around.path} hasBar>
      <Story
        headingLevel={1}
        title={around.title}
        paragraphs={around.paragraphs.map((text) =>
          fill(text, { houses: houses.length }),
        )}
        lead
        image={
          around.photo && (
            <SitePhoto
              first
              photo={around.photo}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          )
        }
      />
      {areas.map((area) => (
        <RoadList
          key={area}
          size="small"
          className="bg-muted"
          title={areas.length > 1 ? `${stopsTitle}, ${area}` : stopsTitle}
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
      {second && (
        <Story
          headingLevel={2}
          title={second.title}
          paragraphs={second.paragraphs}
          imageSide="start"
          image={
            second.photo && (
              <SitePhoto
                photo={second.photo}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            )
          }
        />
      )}
      {around.questions.length > 0 && (
        <Questions
          headingLevel={2}
          title={around.questionsTitle}
          items={around.questions}
          firstOpen
          tone="muted"
        />
      )}
      <HomeEnd
        agency={agency}
        other={{ path: "/", menu: agency.copy.home.menu }}
      />
    </SiteFrame>
  );
}
