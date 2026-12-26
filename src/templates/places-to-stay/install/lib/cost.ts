import { addDays, countNights } from "@/templates/shared/lib/nights";
import type {
  Cost,
  CostLine,
  Fee,
  Party,
  Place,
  PlaceWithCost,
  Season,
  Stay,
  Terms,
  Wish,
} from "./places-type";
import { getProblem, getSeason, getWhyNot } from "./rules";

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
  place: Place,
  { adults, children, dogs }: Party,
  nights: number,
  { fees }: Terms,
): CostLine[] {
  const counts: Record<Fee["per"], number> = {
    stay: 1,
    night: nights,
    "person-night": (adults + children) * nights,
    "adult-night": adults * nights,
    "dog-stay": dogs,
  };
  return [...place.fees, ...fees]
    .map(({ name, amount: each, per }) => {
      const count = counts[per];
      return { what: "fee" as const, name, count, each, amount: count * each };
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
  const lines = [
    ...getNightLines(place, stay),
    ...getFeeLines(place, stay, countNights(stay.arrive, stay.leave), terms),
  ];
  return {
    ok: true,
    lines,
    total: getSum(lines),
  };
}

/** Up to a week more than the fewest nights: a price for the week can be lower
    than its nights, and the fewest can end on a day when nobody may leave. */
const mostMore = 7;

/**
 * The cheapest stay that these people could ask for in the next twelve months.
 * It is what "from" means: real nights that the rules let through, with
 * everything in. The earliest one if several cost the same.
 *
 * A list asks this for every house, so it leaves out what can't be cheaper: a
 * stay whose nights would cost too much at the lowest price they touch, and
 * days in the middle of a season, where every stay costs what it did before.
 */
export function getCheapest(place: Place, party: Party, terms: Terms) {
  let best: { stay: Stay; lines: CostLine[]; total: number } | undefined;
  /** No stay with so many nights, all from `arrive` to `last`, costs less. */
  const getLeast = (count: number, arrive: string, last: string) => {
    const prices = place.seasons
      .filter(({ from, until }) => from <= last && arrive <= until)
      .map(({ night, week = Infinity }) => Math.min(night, week / 7));
    const fees = getSum(getFeeLines(place, party, count, terms));
    return Math.min(...prices) * count + fees;
  };

  const end = addDays(terms.today, 365);
  let tried = 0;
  for (let arrive = terms.today; arrive <= end; arrive = addDays(arrive, 1)) {
    const season = getSeason(place, arrive);
    if (!season) continue;
    const { minNights, until, changeOn } = season;
    if (arrive === season.from) tried = 0;
    const last = addDays(arrive, minNights + mostMore - 1);

    if (!best || getLeast(minNights, arrive, last) < best.total) {
      for (let more = 0; more <= mostMore; more++) {
        const count = minNights + more;
        const leave = addDays(arrive, count);
        if (best && getLeast(count, arrive, last) >= best.total) break;
        const stay = { ...party, arrive, leave };
        const cost = getCost(place, stay, terms);
        if (cost.ok && (!best || cost.total < best.total)) {
          best = { stay, lines: cost.lines, total: cost.total };
        }
      }
    }

    // Once every weekday had its turn, only stays that reach the next season
    // can still cost something else.
    const isShut = place.closed?.some(
      (time) => time.from <= last && arrive <= time.until,
    );
    tried = last <= until && !isShut ? tried + 1 : 0;
    if (tried >= (changeOn === undefined ? 1 : 7)) {
      const reaches = addDays(until, 1 - minNights - mostMore);
      if (reaches > arrive) arrive = reaches;
      tried = 0;
    }
  }
  return best;
}

/** One house for one wish: its total, "from" when there are no nights yet, or
    the reason why not. Every page that shows a price calls this. */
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
  const cheapest = getCheapest(place, party, terms);
  if (!cheapest) return { place, cost: { ok: false, why: "no-price-yet" } };
  const { lines, total } = cheapest;
  return { place, stay: cheapest.stay, cost: { ok: true, lines, total } };
}
