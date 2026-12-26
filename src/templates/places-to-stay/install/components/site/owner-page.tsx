import { RoadList } from "@/library/road-list/road-list";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Agency } from "../../lib/agency-type";
import type { Owner, PlaceWithCost } from "../../lib/places-type";
import { usualParty } from "../../lib/search";
import { fill } from "../../lib/words";
import { hasPicture } from "./house-photo";
import { getHouseRow } from "./house-row";
import { PageTitle } from "./page-section";
import { SiteFrame } from "./site-frame";

/** Somebody with two houses or more. It shows the houses and not a face. */
export function OwnerPage({
  agency,
  today,
  owner,
  houses,
}: {
  agency: Agency;
  today: string;
  owner: Owner;
  /** In the order of the road, each with its cheapest stay. */
  houses: PlaceWithCost[];
}) {
  const { copy, locale, currency } = agency;
  return (
    <SiteFrame agency={agency} current={agency.pages.people?.path} hasBar>
      <div className="px-4 pt-8 md:px-8 md:pt-12 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <PageTitle>{owner.name}</PageTitle>
          <p className="mt-4 max-w-[56ch] text-lg text-pretty md:text-xl md:leading-relaxed">
            {owner.line}
          </p>
        </div>
      </div>
      <RoadList
        className="pt-10 md:pt-12 xl:pt-12"
        title={fill(copy.owner.housesTitle, { count: houses.length })}
        items={houses.map((offer, index) =>
          getHouseRow({
            agency,
            today,
            search: { ...usualParty, page: 1 },
            offer,
            first: index === 0,
          }),
        )}
        size={houses.some(({ place }) => hasPicture(place)) ? "large" : "small"}
        imageSize="large"
        locale={locale}
        currency={currency}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
