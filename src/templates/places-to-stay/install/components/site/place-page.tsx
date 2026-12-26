import type { ReactNode } from "react";
import { PhotoGallery } from "@/library/photo-gallery/photo-gallery";
import { RoadStrip } from "@/library/road-list/road-list";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import { countNights } from "@/templates/shared/lib/nights";
import type { Agency } from "../../lib/agency-type";
import { getBooking } from "../../lib/booking";
import { getOwnersWithPage } from "../../lib/owned";
import type {
  OwnerWithHouses,
  PlaceWithCost,
  Search,
} from "../../lib/places-type";
import { toHref } from "../../lib/search";
import {
  fill,
  sayAllIn,
  sayDogs,
  sayExtraEach,
  sayExtras,
  sayLength,
  sayMoney,
  sayNights,
  sayRange,
  saySeason,
  sayWho,
  sayWhy,
} from "../../lib/words";
import { Bill } from "./bill";
import { Extras } from "./extras";
import { hasPicture } from "./house-photo";
import { KeepBox } from "./keep";
import { PageTitle, textLink } from "./page-section";
import { manyPhotos, PlacePhotos } from "./place-photos";
import { NightsFold } from "./nights-fold";
import { PriceBar } from "./price-bar";
import type { Navigate } from "./search-bar";
import { SiteFrame } from "./site-frame";

export function PlacePage({
  agency,
  today,
  search,
  offer,
  owners,
  navigate,
}: {
  agency: Agency;
  today: string;
  search: Search;
  offer: PlaceWithCost;
  /** All of them, or none when they can't be read. */
  owners: OwnerWithHouses[];
  navigate?: Navigate;
}) {
  const { place, cost } = offer;
  const { copy, locale, currency } = agency;
  const { place: words } = copy;
  const { slug, name, line, road, area, photos, deposit } = place;
  const { arrive, leave } = search;
  const path = `/places/${slug}`;
  const nights = arrive && leave ? { arrive, leave } : undefined;
  const length = nights && sayLength(countNights(nights.arrive, nights.leave));
  const owner = owners.find((one) => one.slug === place.owner);
  const hasOwnerPage = owner && getOwnersWithPage(owners).includes(owner);
  const allIn = sayAllIn([place]);
  const extras = sayExtras(agency, [offer]);
  const season = "season" in cost ? cost : undefined;
  const stops = agency.onTheWay.filter((stop) => stop.area === area);
  const booking = getBooking(agency, place, search);
  const action = booking ?? {
    label: words.ask,
    href: toHref(agency, "/ask", search, [slug]),
  };

  return (
    <SiteFrame
      agency={agency}
      current="/"
      bar={
        cost.ok && (
          <PriceBar
            price={
              season
                ? sayRange(agency, season)
                : "total" in cost && sayMoney(agency, cost.total)
            }
            detail={
              season ? saySeason(season, search, place) : `${length}, ${allIn}`
            }
            action={
              season
                ? { label: words.pickNights, href: "#nights" }
                : {
                    label: booking?.label ?? copy.keep.askNow,
                    href: action.href,
                  }
            }
            // The cost on the screen says the same and more.
            others="[data-cost] section a, #nights summary, #nights button[type=submit]"
          />
        )
      }
    >
      {hasPicture(place) && (
        <PlacePhotos place={place} label={words.allPhotos} />
      )}
      <div className="px-4 py-8 md:px-8 md:py-8 xl:px-20">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:grid-rows-[auto_1fr]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <PageTitle>{name}</PageTitle>
              <KeepBox slug={slug} name={name} words={copy.keep} first={[]} />
            </div>
            <p className="mt-4 max-w-[56ch] text-lg text-pretty md:text-xl md:leading-relaxed">
              {line}
            </p>
            {road && stops.length > 1 && (
              <RoadStrip
                className="mt-10"
                at={road.minutesUp}
                label={words.here}
                stops={stops.map(({ minutesUp, name }) => ({
                  at: minutesUp,
                  label: name,
                }))}
              />
            )}
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div data-cost className="flex flex-col gap-4 lg:sticky lg:top-6">
              {season && (
                <p>
                  <span className="block text-3xl font-semibold tabular-nums">
                    {sayRange(agency, season)}
                  </span>
                  <span className="mt-1 block text-base text-pretty text-muted-foreground">
                    {saySeason(season, search, place)}
                  </span>
                </p>
              )}
              <NightsFold
                site={{ base: agency.base, locale }}
                path={path}
                search={search}
                today={today}
                error={search.isOver ? copy.home.over : undefined}
                submitLabel={words.seeCost}
                navigate={navigate}
                summary={
                  nights && `${sayNights(nights, today)}, ${sayWho(search)}`
                }
                words={words}
              />
              {!season && (
                <Bill
                  title={
                    "total" in cost
                      ? `${length}, ${allIn}`
                      : (length ?? sayWho(search))
                  }
                  {...("total" in cost
                    ? {
                        lines: cost.lines,
                        total: cost.total,
                        totalLabel: copy.price.total,
                        after: (extras.length > 0 || deposit) && (
                          <>
                            <Extras title={copy.price.extras} lines={extras} />
                            {deposit && (
                              <p className="mt-4 first:mt-0">
                                {fill(words.deposit, {
                                  amount: sayMoney(agency, deposit.amount),
                                })}{" "}
                                {deposit.text}
                              </p>
                            )}
                          </>
                        ),
                        note: booking?.note ?? words.note,
                        action: { label: action.label, href: action.href },
                      }
                    : !cost.ok && {
                        problem: sayWhy(agency, place, search, cost, today),
                        suggestion: cost.instead && {
                          label: fill(copy.why.try, {
                            nights: sayNights(cost.instead, today),
                          }),
                          href: toHref(agency, path, {
                            ...search,
                            ...cost.instead,
                          }),
                        },
                      })}
                  locale={locale}
                  currency={currency}
                  linkComponent={SiteLink}
                />
              )}
            </div>
          </div>

          <div className="space-y-12">
            <section>
              <SectionTitle>{words.factsTitle}</SectionTitle>
              <dl className="mt-4 divide-y divide-border border-y border-border text-base md:text-lg">
                {place.bedrooms ? (
                  <Fact name={words.bedsLabel}>
                    {place.bedrooms.map((room) => (
                      <span key={room.name} className="block">
                        {room.name}: {room.beds}
                      </span>
                    ))}
                  </Fact>
                ) : (
                  <Fact name={copy.side.rows.sleeps}>{place.sleeps}</Fact>
                )}
                {place.bathrooms && (
                  <Fact name={words.bathroomsLabel}>
                    {place.bathrooms.map((room) => (
                      <span key={room} className="block">
                        {room}
                      </span>
                    ))}
                  </Fact>
                )}
                {!place.facts.some((fact) => fact.name === words.dogsLabel) && (
                  <Fact name={words.dogsLabel}>{sayDogs(place.dogs)}</Fact>
                )}
                {place.facts.map((fact) => (
                  <Fact key={fact.name} name={fact.name}>
                    {fact.text}
                  </Fact>
                ))}
                {place.extras?.map((extra) => (
                  <Fact key={extra.name} name={extra.name}>
                    {sayExtraEach(agency, extra)}
                  </Fact>
                ))}
              </dl>
            </section>
            {place.rules.length > 0 && (
              <section>
                <SectionTitle>{words.rulesTitle}</SectionTitle>
                <dl className="mt-4 space-y-6 text-base md:text-lg">
                  {place.rules.map(({ question, answer }) => (
                    <div key={question}>
                      <dt className="font-semibold text-pretty">{question}</dt>
                      <dd className="mt-1 max-w-[60ch] text-pretty">
                        {answer}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {owner && (
              <section>
                <SectionTitle>{words.ownerTitle}</SectionTitle>
                <p className="mt-4 max-w-[60ch] text-base text-pretty md:text-lg">
                  <strong className="font-semibold">{owner.name}.</strong>{" "}
                  {owner.line}
                </p>
                {hasOwnerPage && (
                  <p className="mt-2 text-base md:text-lg">
                    <SiteLink
                      href={to(agency, `/owners/${owner.slug}`)}
                      className={textLink}
                    >
                      {fill(
                        owner.houses.length === 2
                          ? words.ownerBoth
                          : words.ownerAll,
                        { count: owner.houses.length },
                      )}
                    </SiteLink>
                  </p>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
      {photos.length >= manyPhotos && (
        <PhotoGallery
          id="photos"
          title={fill(words.allPhotos, { count: `${photos.length}` })}
          photos={photos.map((photo) => ({
            image: (
              <SitePhoto photo={photo} sizes="(min-width: 768px) 33vw, 100vw" />
            ),
            large: <SitePhoto photo={photo} sizes="100vw" />,
            href: photo.src,
            width: 4,
            height: 3,
          }))}
        />
      )}
    </SiteFrame>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance md:text-3xl">
      {children}
    </h2>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="font-semibold">{name}</dt>
      <dd className="text-pretty">{children}</dd>
    </div>
  );
}
