import type { ComponentProps } from "react";
import { Pagination } from "@/library/pagination/pagination";
import { RoadList } from "@/library/road-list/road-list";
import { cn } from "@/lib/utils";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Agency } from "../../lib/agency-type";
import type { PlacePage, PlaceWithCost, Search } from "../../lib/places-type";
import { toHref, toQuery } from "../../lib/search";
import {
  fill,
  sayCount,
  sayFacts,
  sayNights,
  sayWho,
  sayWhy,
} from "../../lib/words";
import { HomeEnd } from "./home-end";
import { HomeHero } from "./home-hero";
import { hasPicture } from "./house-photo";
import { getHouseRow } from "./house-row";
import { KeepBar, KeepBox, KeepSync } from "./keep";
import { textLink } from "./page-section";
import { Road } from "./road";
import type { Navigate } from "./search-bar";
import { SiteFrame } from "./site-frame";

/** Every house, road by road: those that fit, and the others with a reason. */
export function HomePage({
  agency,
  today,
  page,
  kept,
  navigate,
}: {
  agency: Agency;
  today: string;
  page: PlacePage;
  /** The houses in the address, from somebody who came back to change nights. */
  kept: string[];
  navigate?: Navigate;
}) {
  const { copy, locale, currency } = agency;
  const { home, keep } = copy;
  const { search, fits, others, largest, found, total, pages, shape } = page;
  const hasNights = Boolean(search.arrive);
  const isSearched = toQuery({ ...search, page: 1, sort: undefined }) !== "";
  const hasOwnAddress = shape.first === "areas";
  const path = hasOwnAddress ? "/places" : "/";
  const isAlone = isSearched || hasOwnAddress;
  const headingLevel = isAlone ? 1 : 2;
  const fitting =
    found === 0 ? home.fits.none : found === 1 ? home.fits.one : home.fits.many;

  const toKeep = ({ place }: PlaceWithCost, onlyKept = false) => (
    <KeepBox
      slug={place.slug}
      name={place.name}
      words={keep}
      first={kept}
      onlyKept={onlyKept}
      hasBar
    />
  );

  /** "25 to 48 of 212", for what is on this page. */
  const before = shape.perPage ? (search.page - 1) * shape.perPage : 0;
  const sayRange = (shown: number, start: number, all: number) =>
    shown > 0 && shown < all
      ? fill(home.range, {
          from: `${start + 1}`,
          to: `${start + shown}`,
          all: `${all}`,
        })
      : undefined;

  const isRoad = !search.sort;
  const hasRoads = shape.groups.length > 1;
  const roads = shape.groups.flatMap(({ area, hasRoad }) => {
    const offers = fits.filter(({ place }) => place.area === area);
    return offers.length > 0 ? { area, hasRoad, offers } : [];
  });

  const getList = (offers: PlaceWithCost[], area?: string) => {
    const isFirst = offers[0] === fits[0];
    const minutes = offers.map(({ place }) => place.road?.minutesUp ?? 0);
    // After a search nothing stands before the first house that fits, and what
    // lies between two pages is only on one of them.
    const from = isSearched || !isFirst || before > 0 ? minutes[0] : 0;
    const to =
      pages > 1 && offers.at(-1) === fits.at(-1)
        ? (minutes.at(-1) ?? 0)
        : Infinity;
    return {
      items: offers.map((offer, index) => {
        const row = getHouseRow({
          agency,
          today,
          search,
          offer,
          first: isFirst && index === 0,
        });
        return {
          ...row,
          at: area ? row.at : undefined,
          // Under the name of its road nobody has to say it again.
          detail:
            hasRoads && !isRoad
              ? `${sayFacts(offer.place)}, ${offer.place.area}`
              : row.detail,
          action: toKeep(offer),
        };
      }),
      between: agency.onTheWay.flatMap((stop) =>
        stop.text &&
        stop.area === area &&
        stop.minutesUp >= from &&
        stop.minutesUp <= to
          ? { at: stop.minutesUp, text: stop.text }
          : [],
      ),
      // A row of grey boxes says less than none.
      size: fits.some(({ place }) => hasPicture(place))
        ? ("large" as const)
        : ("small" as const),
      imageSize: "large" as const,
      locale,
      currency,
    };
  };

  const isAll = !isSearched && !hasNights && total === found;
  const head: ComponentProps<typeof RoadList> = {
    title: isAll
      ? fill(home.all, { count: total })
      : fill(fitting, { count: found, who: sayWho(search, sayCount) }),
    headingLevel,
    description:
      found === 0 && largest
        ? fill(home.largest, { house: largest.name, count: largest.sleeps })
        : sayRange(fits.length, before, found),
    aside: found > 1 && (
      <>
        <OrderLinks agency={agency} path={path} search={search} />
        <p className="text-muted-foreground lg:text-end">{home.keepHint}</p>
      </>
    ),
    items: [],
  };
  const lists: ComponentProps<typeof RoadList>[] =
    !isRoad || !hasRoads
      ? [{ ...head, ...getList(fits, isRoad ? roads[0]?.area : undefined) }]
      : [
          head,
          ...roads.map(({ area, hasRoad, offers }) => {
            const list = getList(offers, area);
            return {
              ...list,
              title: area,
              headingLevel: isAlone ? (2 as const) : (3 as const),
              items: hasRoad
                ? list.items
                : list.items.map((item) => ({ ...item, at: undefined })),
            };
          }),
        ];

  return (
    <SiteFrame agency={agency} current="/">
      <KeepSync slugs={kept} />
      {!isAlone && <HomeHero agency={agency} count={total} />}
      {/* The bar stays at the thumb as long as there are houses. */}
      <div>
        <Road
          site={{ base: agency.base, locale }}
          path={path}
          search={search}
          today={today}
          isFolded
          pick={home.pick}
          submitLabel={home.show}
          error={search.isOver ? home.over : undefined}
          navigate={navigate}
          filters={
            shape.hasFilters
              ? {
                  areas: shape.groups.map(({ area }) => area),
                  hasBedrooms: shape.hasBedrooms,
                  found,
                  words: copy.filters,
                }
              : undefined
          }
          lists={lists}
        />
        {others.length > 0 && (
          <RoadList
            className="pt-0 md:pt-0 xl:pt-0"
            size="small"
            title={fill(
              total - found === 1 ? home.others.one : home.others.many,
              { count: total - found },
            )}
            description={sayRange(
              others.length,
              Math.max(before - found, 0),
              total - found,
            )}
            items={others.map((offer) => {
              const { place, cost } = offer;
              return {
                id: place.slug,
                at: isRoad && !hasRoads ? place.road?.minutesUp : undefined,
                name: place.name,
                href: toHref(agency, `/places/${place.slug}`, search),
                action: toKeep(offer, true),
                detail: hasRoads && place.area,
                text: !cost.ok && (
                  <>
                    {sayWhy(agency, place, search, cost, today)}{" "}
                    {cost.instead && (
                      <SiteLink
                        href={toHref(agency, path, {
                          ...search,
                          ...cost.instead,
                          page: 1,
                        })}
                      >
                        {fill(copy.why.try, {
                          nights: sayNights(cost.instead, today),
                        })}
                      </SiteLink>
                    )}
                  </>
                ),
              };
            })}
            linkComponent={SiteLink}
          />
        )}
        {pages > 1 && (
          <div className="px-4 pb-12 md:px-8 md:pb-16 xl:px-20">
            <Pagination
              className="mx-auto max-w-7xl"
              page={search.page}
              pages={pages}
              getHref={(next) =>
                toHref(agency, path, { ...search, page: next })
              }
              linkComponent={SiteLink}
            />
          </div>
        )}
        <KeepBar agency={agency} wish={search} first={kept} />
      </div>
      <HomeEnd
        agency={agency}
        other={agency.pages.people ?? agency.pages.around}
      />
    </SiteFrame>
  );
}

/** The order as links, so it is in the address and works without scripts. */
function OrderLinks({
  agency,
  path,
  search,
}: {
  agency: Agency;
  path: string;
  search: Search;
}) {
  const { home } = agency.copy;
  const orders: { sort: Search["sort"]; label: string }[] = [
    { sort: undefined, label: home.order },
    // One price is for three nights and another for seven, so none is lowest.
    ...(search.arrive ? [{ sort: "price" as const, label: home.byPrice }] : []),
    { sort: "beds", label: home.byBeds },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 lg:justify-end">
      {orders.map(({ sort, label }) => (
        <li key={label}>
          <SiteLink
            href={toHref(agency, path, { ...search, sort, page: 1 })}
            scroll={false}
            aria-current={sort === search.sort ? "true" : undefined}
            className={cn(
              textLink,
              "inline-flex min-h-11 items-center font-normal text-muted-foreground aria-current:font-semibold aria-current:text-foreground aria-current:no-underline",
            )}
          >
            {label}
          </SiteLink>
        </li>
      ))}
    </ul>
  );
}
