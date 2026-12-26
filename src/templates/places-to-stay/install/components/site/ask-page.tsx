import { SiteLink } from "@/templates/shared/components/site/site-link";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import type { AskAnswer } from "../../lib/ask-answer";
import type { PlaceWithCost, Search } from "../../lib/places-type";
import { toHref, toQuery } from "../../lib/search";
import {
  fill,
  sayMoney,
  sayNights,
  sayStay,
  sayWho,
  sayWhy,
} from "../../lib/words";
import { AskForm } from "./ask-form";
import { ButtonLink } from "./button-link";
import { HousePhoto } from "./house-photo";
import { KeepSync } from "./keep";
import { PageSection, PageTitle, textLink } from "./page-section";
import { SiteFrame } from "./site-frame";

/** The houses in the order somebody wants them, sent as one message. */
export function AskPage({
  agency,
  today,
  search,
  places,
  gone,
  onSend,
  action,
}: {
  agency: Agency;
  today: string;
  search: Search;
  /** In the order of the address. */
  places: PlaceWithCost[];
  /** What the address names and nobody lets any more. */
  gone: string[];
  onSend: (form: FormData) => Promise<AskAnswer>;
  /** Where the form goes without scripts. */
  action?: string;
}) {
  const { copy, phone, locale } = agency;
  const { ask, why } = copy;
  const { arrive, leave } = search;
  const slugs = places.map(({ place }) => place.slug);
  const toRoad = toHref(agency, "/", search, slugs);

  if (places.length === 0) {
    return (
      <SiteFrame agency={agency}>
        <PageSection>
          <PageTitle>{ask.emptyTitle}</PageTitle>
          <p className="mt-6 max-w-[60ch] text-lg text-pretty md:text-xl">
            {ask.emptyText}
          </p>
          <ButtonLink href={toRoad} size="lg" className="mt-8">
            {ask.toRoad}
          </ButtonLink>
        </PageSection>
      </SiteFrame>
    );
  }

  const nights = arrive && leave ? { arrive, leave } : undefined;
  const fits = nights ? places.filter(({ cost }) => cost.ok) : [];
  const others = nights ? places.filter(({ cost }) => !cost.ok) : [];

  const intro = (
    <>
      <PageTitle>
        {nights
          ? fill(ask.title, { nights: sayNights(nights, today) })
          : ask.titleNoNights}
      </PageTitle>
      {fits.length === 0 && (
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted-foreground">
          {nights ? ask.noneFits : ask.needNights}
        </p>
      )}
      <p className="mt-4 text-base md:text-lg">
        {nights && fits.length > 0
          ? sayStay({ ...search, ...nights })
          : sayWho(search)}
        {". "}
        <SiteLink href={toRoad} className={textLink}>
          {ask.change}
        </SiteLink>
      </p>
      {gone.length > 0 && (
        <p className="mt-4 text-base md:text-lg">
          {fill(gone.length === 1 ? ask.gone.one : ask.gone.many, {
            count: gone.length,
          })}
        </p>
      )}
    </>
  );

  return (
    <SiteFrame agency={agency}>
      <KeepSync slugs={slugs} />
      <PageSection>
        {fits.length === 0 && intro}
        {fits.length > 0 && (
          <AskForm
            // Other nights or houses are another question. Another order isn't.
            key={toQuery(search, slugs.toSorted())}
            words={ask}
            phone={phone}
            clock={getClock(agency)}
            privacyHref={agency.privacyHref}
            roadHref={to(agency, "/")}
            roadLabel={copy.nav.houses}
            pageHref={toHref(agency, "/ask", search)}
            nights={{ arrive: arrive ?? "", leave: leave ?? "" }}
            party={{
              adults: search.adults,
              children: search.children,
              dogs: search.dogs,
            }}
            houses={fits.map(({ place, cost }) => ({
              slug: place.slug,
              name: place.name,
              total: cost.ok
                ? sayMoney({ locale, currency: agency.currency }, cost.total)
                : "",
              photo: <HousePhoto place={place} sizes="160px" />,
            }))}
            onSend={onSend}
            action={action}
          >
            {intro}
          </AskForm>
        )}

        {others.length > 0 && (
          <div className="mt-12 max-w-2xl">
            <h2 className="text-2xl font-semibold">{ask.notThese}</h2>
            <ul className="mt-4 divide-y divide-border">
              {others.map(({ place, cost }) => {
                if (cost.ok) return null;
                return (
                  <li key={place.slug} className="py-4 text-base md:text-lg">
                    <strong className="font-semibold">{place.name}.</strong>{" "}
                    {sayWhy(agency, place, search, cost, today)}{" "}
                    {cost.instead && (
                      <SiteLink
                        href={toHref(
                          agency,
                          "/ask",
                          { ...search, ...cost.instead },
                          slugs,
                        )}
                        className={textLink}
                      >
                        {fill(why.try, {
                          nights: sayNights(cost.instead, today),
                        })}
                      </SiteLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {fits.length === 0 && (
          <ButtonLink href={toRoad} size="lg" className="mt-8">
            {ask.toRoad}
          </ButtonLink>
        )}
      </PageSection>
    </SiteFrame>
  );
}
