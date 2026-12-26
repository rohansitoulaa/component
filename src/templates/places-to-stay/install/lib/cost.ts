import { addDays, countNights } from "@/templates/shared/lib/nights";
import type {
  Cost,
  CostLine,
  Fee,
  FeeLine,
  Party,
  Place,
  PlaceWithCost,
  Season,
  Stay,
  Terms,
  Wish,
} from "./places-type";
import { getProblem, getSeason, getWhyNot } from "./rules";
import { getSeasonPrice } from "./season-price";

/* The only place that adds up money. A page, an email or a list that needs a
   price asks here, so all of them say the same one. */

/** The nights by season. In each, full weeks first if it has a price for them. */
function getNightLines(place: Place, { arrive, leave }: Stay): CostLine[] {
  const parts: { season: Season; count: number }[] = [];
  for (let night = arrive; night < leave; night = addDays(night, 1)) {
    const season = getSeason(place, night);
    // `getProblem` has made sure that every night has one.
    if (!season) throw new Error(`${place.slug} has no price for ${night}`);
    const last = parts.at(-1);
    if (last?.season === season) last.count++;
    else parts.push({ season, count: 1 });
  }
  return parts.flatMap(({ season: { night, week }, count }) => {
    const weeks = week === undefined ? 0 : Math.floor(count / 7);
    const rest = count - weeks * 7;
    return [
      {
        what: "week" as const,
        count: weeks,
        each: week ?? 0,
        amount: weeks * (week ?? 0),
      },
      {
        what: "night" as const,
        count: rest,
        each: night,
        amount: rest * night,
      },
    ].filter((line) => line.count > 0);
  });
}

function getFeeLines(
  fees: Fee[],
  { adults, children, dogs }: Party,
  nights: number,
): FeeLine[] {
  const counts: Record<Fee["per"], number> = {
    stay: 1,
    night: nights,
    "person-stay": adults + children,
    "person-night": (adults + children) * nights,
    "adult-night": adults * nights,
    "dog-stay": dogs,
  };
  return fees
    .map(({ name, amount: each, per }) => {
      const count = counts[per];
      const amount = count * each;
      return { what: "fee" as const, name, per, count, each, amount };
    })
    .filter(({ count }) => count > 0);
}

const getSum = (lines: CostLine[]) =>
  lines.reduce((sum, { amount }) => sum + amount, 0);

/** What these people pay for these nights, with everything that nobody can
    refuse. Nights that can't be had have a reason and never a price. */
export function getCost(place: Place, stay: Stay, terms: Terms): Cost {
  const why = getProblem(place, stay, terms.today);
  if (why) return { ok: false, why };
  const nights = countNights(stay.arrive, stay.leave);
  const lines = [
    ...getNightLines(place, stay),
    ...getFeeLines([...place.fees, ...terms.fees], stay, nights),
  ];
  return {
    ok: true,
    lines,
    total: getSum(lines),
    extras: getFeeLines(place.extras ?? [], stay, nights),
  };
}

/** One house for one wish: its total, what the coming season costs when there
    are no nights yet, or the reason why not. Every page that shows a price calls
    this. */
export function getOffer(
  place: Place,
  { adults, children, dogs, arrive, leave }: Wish,
  terms: Terms,
): PlaceWithCost {
  const party = { adults, children, dogs };
  const stay = arrive && leave ? { ...party, arrive, leave } : undefined;
  const whyNot = getWhyNot(place, stay ?? party, terms);
  if (whyNot) return { place, cost: { ok: false, ...whyNot } };
  if (stay) return { place, stay, cost: getCost(place, stay, terms) };
  const cost = getSeasonPrice(place, party, terms);
  return { place, cost: cost ?? { ok: false, why: "no-price-yet" } };
}
