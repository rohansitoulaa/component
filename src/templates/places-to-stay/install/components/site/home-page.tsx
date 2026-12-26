import { CallToAction } from "@/library/call-to-action/call-to-action";
import { RoadList } from "@/library/road-list/road-list";
import { cn } from "@/lib/utils";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import type {
  Place,
  PlacePage,
  PlaceWithCost,
  Search,
} from "../../lib/places-type";
import { toHref, toQuery } from "../../lib/search";
import { fill, sayCount, sayNights, sayWho, sayWhy } from "../../lib/words";
import { getHouseRow } from "./house-row";
import { KeepBar, KeepBox, KeepSync } from "./keep";
import { PageTitle, textLink } from "./page-section";
import { Road } from "./road";
import type { Navigate } from "./search-bar";
import { SiteFrame } from "./site-frame";

/** Every house on one road: those that fit, and the others with a reason. */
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
  const { copy, photos, locale, currency, phone } = agency;
  const { home, keep } = copy;
  const { search, fits, others, found, total } = page;
  const hasNights = Boolean(search.arrive);
  const isSearched = toQuery({ ...search, page: 1, sort: undefined }) !== "";
  const isRoad = !search.sort;
  // After a search nothing stands before the first house that fits.
  const start = isSearched ? (fits[0]?.place.road?.minutesUp ?? 0) : 0;
  const fitting =
    found === 0 ? home.fits.none : found === 1 ? home.fits.one : home.fits.many;

  const toKeep = ({ place }: PlaceWithCost, onlyKept = false) => (
    <KeepBox
      slug={place.slug}
      name={place.name}
      words={keep}
      first={kept}
      onlyKept={onlyKept}
    />
  );
  // Only when beds are all that is missing. Then the largest house is an answer.
  const largest = others.every(
    ({ cost }) => !cost.ok && cost.why === "too-many-people",
  )
    ? others
        .map(({ place }) => place)
        .reduce<Place | undefined>(
          (most, place) => (most && most.sleeps >= place.sleeps ? most : place),
          undefined,
        )
    : undefined;

  return (
    <SiteFrame agency={agency} current="houses">
      <KeepSync slugs={kept} />
      {!isSearched && (
        <div className="px-4 pt-4 md:px-8 md:pt-4 xl:px-20">
          <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2 md:gap-10">
            <div className="flex flex-col justify-center">
              <PageTitle>{fill(home.title, { count: total })}</PageTitle>
              <p className="mt-4 max-w-[46ch] text-lg text-pretty">
                {home.text}
              </p>
            </div>
            <div className="relative h-40 overflow-hidden rounded-xl bg-muted md:h-60 [&_img]:object-cover">
              <SitePhoto
                first
                photo={photos.home}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>
          </div>
        </div>
      )}
      {/* The bar stays at the thumb as long as there are houses. */}
      <div>
        <Road
          site={{ base: agency.base, locale }}
          path="/"
          search={search}
          today={today}
          isFolded={isSearched}
          error={search.isOver ? home.over : undefined}
          navigate={navigate}
          list={{
            title:
              !hasNights && others.length === 0
                ? fill(home.all, { count: total })
                : fill(fitting, {
                    count: found,
                    who: sayWho(search, sayCount),
                  }),
            headingLevel: isSearched ? 1 : 2,
            description:
              found === 0 && largest
                ? fill(home.largest, {
                    house: largest.name,
                    count: largest.sleeps,
                  })
                : undefined,
            aside: found > 1 && <OrderLinks agency={agency} search={search} />,
            items: fits.map((offer, index) => ({
              ...getHouseRow({
                agency,
                today,
                search,
                offer,
                first: index === 0,
              }),
              action: toKeep(offer),
            })),
            between: isRoad
              ? agency.onTheWay.flatMap(({ minutesUp, text }) =>
                  text && minutesUp >= start ? { at: minutesUp, text } : [],
                )
              : [],
            locale,
            currency,
          }}
        />
        {others.length > 0 && (
          <RoadList
            className="pt-0 md:pt-0 xl:pt-0"
            size="small"
            title={fill(
              others.length === 1 ? home.others.one : home.others.many,
              { count: others.length },
            )}
            items={others.map((offer) => {
              const { place, cost } = offer;
              return {
                id: place.slug,
                at: isRoad ? place.road?.minutesUp : undefined,
                name: place.name,
                href: toHref(agency, `/places/${place.slug}`, search),
                action: toKeep(offer, true),
                text: !cost.ok && (
                  <>
                    {sayWhy(agency, place, search, cost, today)}{" "}
                    {cost.instead && (
                      <SiteLink
                        href={toHref(agency, "/", {
                          ...search,
                          ...cost.instead,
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
        <KeepBar
          site={{ base: agency.base }}
          wish={search}
          words={keep}
          first={kept}
        />
      </div>
      <CallToAction
        title={home.endTitle}
        description={home.endText}
        action={{ label: copy.ring, href: phone.href }}
        quietAction={{ label: copy.nav.keys, href: to(agency, "/keys") }}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}

/** The order as links, so it is in the address and works without scripts. */
function OrderLinks({ agency, search }: { agency: Agency; search: Search }) {
  const { home } = agency.copy;
  const orders: { sort: Search["sort"]; label: string }[] = [
    { sort: undefined, label: home.order },
    // Each "from" is for other nights, so there is no lowest one yet.
    ...(search.arrive ? [{ sort: "price" as const, label: home.byPrice }] : []),
    { sort: "beds", label: home.byBeds },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5">
      {orders.map(({ sort, label }) => (
        <li key={label}>
          <SiteLink
            href={toHref(agency, "/", { ...search, sort, page: 1 })}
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
