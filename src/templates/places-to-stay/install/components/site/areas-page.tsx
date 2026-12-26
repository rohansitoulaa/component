import { SiteLink } from "@/templates/shared/components/site/site-link";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import type { Search, Shape } from "../../lib/places-type";
import { toHref } from "../../lib/search";
import { fill } from "../../lib/words";
import { ButtonLink } from "./button-link";
import { HomeEnd } from "./home-end";
import { HomeHero } from "./home-hero";
import { KeepBar, KeepSync } from "./keep";
import { PageSection } from "./page-section";
import { NightsBar, type Navigate } from "./search-bar";
import { SiteFrame } from "./site-frame";

/** The first page with more houses than anybody reads: who comes and when, or
    where to. The houses themselves are at /places. */
export function AreasPage({
  agency,
  today,
  search,
  shape: { groups },
  kept,
  navigate,
}: {
  agency: Agency;
  today: string;
  search: Search;
  shape: Shape;
  kept: string[];
  navigate?: Navigate;
}) {
  const { copy, base, locale } = agency;
  const { areas, home } = copy;
  const all = groups.reduce((sum, { count }) => sum + count, 0);
  return (
    <SiteFrame agency={agency} current="houses">
      <KeepSync slugs={kept} />
      <HomeHero agency={agency} count={all} />
      <div>
        <div className="px-4 pt-3 md:px-8 md:pt-4 xl:px-20">
          <div className="mx-auto max-w-7xl">
            <NightsBar
              site={{ base, locale }}
              path="/places"
              search={search}
              today={today}
              isFolded
              pick={home.pick}
              error={search.isOver ? home.over : undefined}
              navigate={navigate}
            />
          </div>
        </div>
        <PageSection>
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
            {areas.title}
          </h2>
          <ul className="mt-6 grid border-t border-border md:mt-8 md:grid-cols-2 md:gap-x-16">
            {groups.map(({ area, count }) => (
              <li key={area} className="border-b border-border">
                <SiteLink
                  href={toHref(agency, "/places", {
                    ...search,
                    area,
                    page: 1,
                  })}
                  className="group flex min-h-16 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="min-w-0 text-xl font-semibold wrap-anywhere decoration-1 underline-offset-4 group-hover:underline md:text-2xl">
                    {area}
                  </span>{" "}
                  <span className="text-base text-muted-foreground tabular-nums">
                    {fill(count === 1 ? areas.count.one : areas.count.many, {
                      count,
                    })}
                  </span>
                </SiteLink>
              </li>
            ))}
          </ul>
          <ButtonLink
            href={toHref(agency, "/places")}
            variant="outline"
            size="lg"
            className="mt-8"
          >
            {fill(areas.all, { count: all })}
          </ButtonLink>
        </PageSection>
        <KeepBar agency={agency} wish={search} first={kept} hasForm={false} />
      </div>
      <HomeEnd
        agency={agency}
        other={{ label: copy.nav.keys, href: to(agency, "/keys") }}
      />
    </SiteFrame>
  );
}
