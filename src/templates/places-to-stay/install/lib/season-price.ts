import { addDays } from "@/templates/shared/lib/nights";
import { getCost } from "./cost";
import type { Party, Place, Season, SeasonCost, Terms } from "./places-type";
import { getSeason } from "./rules";

/* What a stay costs before anybody has picked nights. A lowest price of the
   whole year would be one for January beside a photo of June. */

/** Who looks today comes in about four weeks. */
const daysAhead = 28;
/** What it is for, unless the house wants more. */
const usualNights = 3;

/** One summer is one time, also with two prices in it. */
function getTimes(seasons: Season[]) {
  const times: Season[][] = [];
  for (const season of seasons) {
    const last = times.at(-1)?.at(-1);
    const goesOn =
      last?.name === season.name && addDays(last.until, 1) === season.from;
    if (goesOn) times.at(-1)?.push(season);
    else times.push([season]);
  }
  return times;
}

/** What the stays of so many nights cost that the rules let through, from the
    first day to the last. Those inside one season all cost the same, so one of
    them is enough. */
function getTotals(
  place: Place,
  party: Party,
  terms: Terms,
  { from, until, nights }: { from: string; until: string; nights: number },
) {
  const totals: number[] = [];
  const last = addDays(until, 1 - nights);
  let arrive = from;
  while (arrive <= last) {
    const stay = { ...party, arrive, leave: addDays(arrive, nights) };
    const cost = getCost(place, stay, terms);
    if (cost.ok) totals.push(cost.total);
    const next = addDays(arrive, 1);
    const end = cost.ok ? getSeason(place, arrive)?.until : undefined;
    // The first stay with a night after this season.
    const after = end && addDays(end, 2 - nights);
    arrive = after && after > next ? after : next;
  }
  return totals;
}

/** What these people pay in the coming season, from the least to the most, for
    three nights or the fewest that the house takes then. */
export function getSeasonPrice(
  place: Place,
  party: Party,
  terms: Terms,
): SeasonCost | undefined {
  const { today } = terms;
  const [soon, end] = [addDays(today, daysAhead), addDays(today, 365)];
  const times = getTimes(place.seasons).map((seasons) => ({
    seasons,
    from: seasons[0].from > today ? seasons[0].from : today,
    until: seasons[seasons.length - 1].until,
  }));
  const coming = times.filter(({ from, until }) => until >= soon && from < end);
  // What is nearly over counts only when nothing comes after it.
  const ending = times.filter(({ until }) => until >= today && until < soon);
  for (const { seasons, from, until } of [...coming, ...ending]) {
    const fewest = Math.min(...seasons.map(({ minNights }) => minNights));
    // A week more, because the fewest can end on a day when nobody may leave.
    for (let more = 0; more < 7; more++) {
      const nights = Math.max(usualNights, fewest) + more;
      const totals = getTotals(place, party, terms, { from, until, nights });
      if (totals.length > 0) {
        return {
          ok: true,
          season: seasons[0].name,
          nights,
          least: Math.min(...totals),
          most: Math.max(...totals),
        };
      }
    }
  }
}
