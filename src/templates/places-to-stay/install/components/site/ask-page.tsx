import { cn } from "@/lib/utils";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import type { AskAnswer } from "../../lib/ask-answer";
import { getBooking } from "../../lib/booking";
import type { PlaceWithCost, Search } from "../../lib/places-type";
import { mostKept, toHref, toQuery } from "../../lib/search";
import {
  fill,
  sayExtras,
  sayList,
  sayMoney,
  sayNights,
  sayStay,
  sayWho,
  sayWhy,
} from "../../lib/words";
import { AskForm } from "./ask-form";
import { ButtonLink } from "./button-link";
import { Extras } from "./extras";
import { HousePhoto, hasPicture } from "./house-photo";
import { KeepSync } from "./keep";
import { PageSection, PageTitle, textLink } from "./page-section";
import { SiteFrame } from "./site-frame";

/** The houses in the order somebody wants them, sent as one message. */
export function AskPage({
  agency,
  today,
  search,
  places: all,
  gone,
  onSend,
  action,
}: {
  agency: Agency;
  today: string;
  search: Search;
  /** In the order of the address. Only three of them fit. */
  places: PlaceWithCost[];
  /** What the address names and nobody lets any more. */
  gone: string[];
  onSend: (form: FormData) => Promise<AskAnswer>;
  /** Where the form goes without scripts. */
  action?: string;
}) {
  const { copy, phone, locale } = agency;
  const { ask, why, engine, noPhone } = copy;
  const isEngine = agency.booking.kind === "engine";
  const places = all.slice(0, mostKept);
  const leftOut = all.slice(mostKept).map(({ place }) => place);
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

  const bookings = fits.flatMap(({ place, cost }) => {
    const booking = getBooking(agency, place, search);
    return booking && "total" in cost
      ? { place, booking, total: cost.total }
      : [];
  });
  const hasPictures = fits.some(({ place }) => hasPicture(place));
  const extras = sayExtras(agency, fits);
  // Said once, unless one of the houses is in another system.
  const notes = new Set(bookings.map(({ booking }) => booking.note));

  const intro = (
    <>
      <PageTitle>
        {nights
          ? fill(isEngine ? engine.title : ask.title, {
              nights: sayNights(nights, today),
            })
          : ask.titleNoNights}
      </PageTitle>
      {fits.length === 0 && (
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted-foreground">
          {nights ? ask.noneFits : ask.needNights}
        </p>
      )}
      <p className="mt-4 text-base md:text-lg">
        {nights && fits.length > 0
          ? sayStay(
              { ...search, ...nights },
              fits.map(({ place }) => place),
            )
          : sayWho(search)}
        {". "}
        <SiteLink href={toRoad} className={textLink}>
          {ask.change}
        </SiteLink>
      </p>
      {notes.size === 1 && (
        <p className="mt-2 max-w-[60ch] text-base text-pretty text-muted-foreground md:text-lg">
          {[...notes][0]}
        </p>
      )}
      {leftOut.length > 0 && (
        <p className="mt-4 max-w-[60ch] text-base font-medium text-pretty md:text-lg">
          {fill(leftOut.length === 1 ? ask.leftOut.one : ask.leftOut.many, {
            houses: sayList(leftOut.map(({ name }) => name)),
          })}
        </p>
      )}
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
        {(fits.length === 0 || isEngine) && intro}
        {bookings.length > 0 && (
          <ol className="mt-10 max-w-3xl divide-y divide-border border-y border-border">
            {bookings.map(({ place, booking, total }) => (
              <li
                key={place.slug}
                className={cn(
                  "grid items-start gap-x-4 gap-y-3 py-5 md:gap-x-6",
                  hasPictures
                    ? "grid-cols-[5rem_minmax(0,1fr)_auto] md:grid-cols-[10rem_minmax(0,1fr)_auto]"
                    : "grid-cols-[minmax(0,1fr)_auto]",
                )}
              >
                {hasPictures && (
                  <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted [&_img]:absolute [&_img]:size-full [&_img]:object-cover">
                    <HousePhoto place={place} sizes="160px" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-xl leading-tight font-semibold text-balance wrap-anywhere md:text-2xl md:leading-tight">
                    {place.name}
                  </h2>
                  {notes.size > 1 && (
                    <p className="mt-1 text-base text-pretty text-muted-foreground">
                      {booking.note}
                    </p>
                  )}
                </div>
                <p className="text-xl leading-tight font-semibold tabular-nums md:text-2xl md:leading-tight">
                  {sayMoney(agency, total)}
                </p>
                <ButtonLink
                  href={booking.href}
                  aria-label={`${booking.label}, ${place.name}`}
                  className={cn(
                    "min-h-11 justify-self-start",
                    hasPictures
                      ? "col-span-3 md:col-span-2 md:col-start-2"
                      : "col-span-2",
                  )}
                >
                  {booking.label}
                </ButtonLink>
              </li>
            ))}
          </ol>
        )}
        {bookings.length > 0 && (
          <Extras title={copy.price.extras} lines={extras} />
        )}
        {!isEngine && fits.length > 0 && (
          <AskForm
            // Other nights or houses are another question. Another order isn't.
            key={toQuery(search, slugs.toSorted())}
            words={phone ? ask : { ...ask, failed: noPhone.askFailed }}
            phone={phone}
            clock={getClock(agency)}
            privacyHref={
              agency.privacyHref?.startsWith("/")
                ? to(agency, agency.privacyHref)
                : agency.privacyHref
            }
            roadHref={to(agency, "/")}
            roadLabel={copy.home.menu}
            privacyLabel={copy.footer.privacy}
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
              total:
                "total" in cost
                  ? sayMoney({ locale, currency: agency.currency }, cost.total)
                  : "",
              photo: hasPictures && <HousePhoto place={place} sizes="160px" />,
            }))}
            extras={<Extras title={copy.price.extras} lines={extras} />}
            leftOut={leftOut.map(({ slug }) => slug)}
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
