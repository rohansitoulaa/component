import type { ReactNode } from "react";
import { SideBySide } from "@/library/side-by-side/side-by-side";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Agency } from "../../lib/agency-type";
import type { PlaceWithCost, Search } from "../../lib/places-type";
import { mostKept, toHref } from "../../lib/search";
import {
  fill,
  labels,
  sayDogs,
  sayList,
  sayMinutes,
  sayMoney,
  sayNights,
  sayRange,
  saySeason,
  sayWho,
  sayWhy,
} from "../../lib/words";
import { ButtonLink } from "./button-link";
import { HousePhoto, hasPicture } from "./house-photo";
import { KeepSync } from "./keep";
import { PageSection, PageTitle, textLink } from "./page-section";
import { SiteFrame } from "./site-frame";

/** Two or three houses, only where they differ. All of it is in the address. */
export function SidePage({
  agency,
  today,
  search,
  places: all,
  gone,
}: {
  agency: Agency;
  today: string;
  search: Search;
  /** In the order of the address. Only three of them fit. */
  places: PlaceWithCost[];
  /** What the address names and nobody lets any more. */
  gone: string[];
}) {
  const { copy } = agency;
  const { side, ask } = copy;
  const { arrive, leave } = search;
  const places = all.slice(0, mostKept);
  const leftOut = all.slice(mostKept).map(({ place }) => place);
  const slugs = places.map(({ place }) => place.slug);
  // They go along, so one moves up as soon as another is taken out.
  const allSlugs = all.map(({ place }) => place.slug);
  const toRoad = toHref(agency, "/", search, slugs);

  if (places.length === 0) {
    return (
      <SiteFrame agency={agency}>
        <PageSection>
          <PageTitle>{side.title}</PageTitle>
          <p className="mt-6 max-w-[60ch] text-lg text-pretty md:text-xl">
            {side.empty}
          </p>
          <ButtonLink href={toRoad} size="lg" className="mt-8">
            {ask.toRoad}
          </ButtonLink>
        </PageSection>
      </SiteFrame>
    );
  }

  const facts = new Set(
    places.flatMap(({ place }) => place.facts.map(({ name }) => name)),
  );
  // It has a row for every house, also for those that don't mention it.
  facts.delete(side.rows.dogs);
  const some = (test: (offer: PlaceWithCost) => unknown) => places.some(test);
  const each = (say: (offer: PlaceWithCost) => ReactNode) => places.map(say);

  return (
    <SiteFrame agency={agency}>
      <KeepSync slugs={slugs} />
      <PageSection>
        <PageTitle>{side.title}</PageTitle>
        <p className="mt-4 text-lg md:text-xl">
          {arrive && leave && `${sayNights({ arrive, leave }, today)}, `}
          {sayWho(search)}.{" "}
          <SiteLink href={toRoad} className={textLink}>
            {ask.change}
          </SiteLink>
        </p>
        <p className="mt-2 max-w-[60ch] text-lg text-pretty text-muted-foreground">
          {gone.length > 0
            ? fill(gone.length === 1 ? ask.gone.one : ask.gone.many, {
                count: gone.length,
              })
            : side.text}
        </p>
        {leftOut.length > 0 && (
          <p className="mt-2 max-w-[60ch] text-lg font-medium text-pretty">
            {fill(leftOut.length === 1 ? ask.leftOut.one : ask.leftOut.many, {
              houses: sayList(leftOut.map(({ name }) => name)),
            })}
          </p>
        )}
        <SideBySide
          className="mt-10"
          aria-label={side.title}
          items={places.map(({ place }) => ({
            id: place.slug,
            name: place.name,
            href: toHref(agency, `/places/${place.slug}`, search),
            image: some(({ place }) => hasPicture(place)) && (
              <HousePhoto
                first
                place={place}
                sizes="(min-width: 768px) 25vw, 80px"
              />
            ),
            removeHref: toHref(
              agency,
              "/side-by-side",
              search,
              allSlugs.filter((slug) => slug !== place.slug),
            ),
          }))}
          rows={[
            {
              label: side.rows.total,
              strong: true,
              // It is never folded away, also when all of them cost the same.
              same: false,
              values: each(({ place, cost }) =>
                "total" in cost ? (
                  sayMoney(agency, cost.total)
                ) : cost.ok ? (
                  <>
                    {sayRange(agency, cost)}
                    <span className="block text-base font-normal text-muted-foreground">
                      {saySeason(cost, search, place)}
                    </span>
                  </>
                ) : (
                  <span className="text-base font-normal">
                    {sayWhy(agency, place, search, cost, today)}
                  </span>
                ),
              ),
            },
            // What nobody has said about any of them has no row.
            some(({ place }) => place.road) && {
              label: side.rows.minutes,
              values: each(
                ({ place }) => place.road && sayMinutes(place.road.minutesUp),
              ),
            },
            {
              label: side.rows.sleeps,
              values: each(({ place }) => place.sleeps),
            },
            some(({ place }) => place.bedrooms) && {
              label: side.rows.bedrooms,
              values: each(({ place }) => place.bedrooms?.length),
            },
            some(({ place }) => place.bathrooms) && {
              label: side.rows.bathrooms,
              values: each(({ place }) => place.bathrooms?.length),
            },
            {
              label: side.rows.dogs,
              values: each(({ place }) => sayDogs(place.dogs)),
            },
            ...[...facts].map((label) => ({
              label,
              values: each(
                ({ place }) =>
                  place.facts.find(({ name }) => name === label)?.text,
              ),
            })),
            { label: side.rows.odd, values: each(({ place }) => place.line) },
          ].filter((row) => row !== false)}
          sameLabel={places.length === 2 ? labels.same.two : labels.same.three}
          missingLabel={labels.notSaid}
          removeText={labels.takeOut}
          more={
            places.length < mostKept
              ? { label: side.more, href: toRoad }
              : undefined
          }
          actions={
            <ButtonLink
              href={arrive ? toHref(agency, "/ask", search, allSlugs) : toRoad}
              size="lg"
            >
              {!arrive
                ? copy.place.pickNights
                : agency.booking.kind === "engine"
                  ? copy.engine.askNow
                  : places.length === 1
                    ? copy.keep.askNow
                    : side.ask}
            </ButtonLink>
          }
          linkComponent={SiteLink}
        />
      </PageSection>
    </SiteFrame>
  );
}
