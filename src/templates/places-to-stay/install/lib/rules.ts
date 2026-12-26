import { addDays, countNights } from "@/templates/shared/lib/nights";
import type {
  Nights,
  Party,
  Place,
  Reason,
  Season,
  Stay,
  Terms,
  WhyNot,
  Wish,
} from "./places-type";

/* Who can have which nights, as far as the file says. Nobody told the site
   whether somebody else already has them, so nothing here means "free". */

/** How many days earlier or later, and how many nights more, it offers. */
const nearBy = 7;

const getWeekday = (day: string) => new Date(`${day}T00:00Z`).getUTCDay();

/** Every part of a season that isn't in the other one. */
function cut(season: Season, other: Season): Season[] {
  const [before, after] = [addDays(other.from, -1), addDays(other.until, 1)];
  return [
    { ...season, until: season.until < before ? season.until : before },
    { ...season, from: season.from > after ? season.from : after },
  ].filter(({ from, until }) => from <= until);
}

/**
 * The first and the last night of a season as they count. Where people change
 * on one day, a week that begins before the season or ends after it belongs to
 * it entirely.
 */
export function toWholeWeeks(season: Season): Season {
  const { changeOn, from, until } = season;
  if (changeOn === undefined) return season;
  const early = (getWeekday(from) - changeOn + 7) % 7;
  const late = (changeOn - getWeekday(until) + 6) % 7;
  return {
    ...season,
    from: addDays(from, -early),
    until: addDays(until, late),
  };
}

const known = new WeakMap<Season[], Season[]>();

/** The seasons as they count, none over another. Between two that both change
    on one day, a week belongs to the one it begins in. */
export function getSeasons({ seasons }: Pick<Place, "seasons">) {
  const found = known.get(seasons);
  if (found) return found;
  const weekly = seasons.filter(({ changeOn }) => changeOn !== undefined);
  const others = seasons.filter(({ changeOn }) => changeOn === undefined);
  const all: Season[] = [];
  for (const season of [...weekly.map(toWholeWeeks), ...others]) {
    const rest = all.reduce(
      (parts, other) => parts.flatMap((part) => cut(part, other)),
      [season],
    );
    all.push(...rest);
  }
  all.sort((a, b) => (a.from < b.from ? -1 : 1));
  known.set(seasons, all);
  return all;
}

export function getSeason(place: Pick<Place, "seasons">, night: string) {
  return getSeasons(place).find(
    ({ from, until }) => from <= night && night <= until,
  );
}

/** What nobody has said is one night, or a week where people change on one day. */
export const getFewest = ({ minNights, changeOn }: Season) =>
  minNights ?? (changeOn === undefined ? 1 : 7);

function getPartyProblem(
  place: Place,
  { adults, children, dogs }: Party,
): Reason | undefined {
  if (adults + children > place.sleeps) return "too-many-people";
  if (place.dogs !== "yes" && dogs > place.dogs) return "no-dogs";
}

function getNightsProblem(
  place: Place,
  { arrive, leave }: Nights,
  today: string,
): Reason | undefined {
  if (arrive < today) return "over";
  const count = countNights(arrive, leave);
  if (count < 1) return "too-short";
  const last = addDays(leave, -1);
  if (place.closed?.some(({ from, until }) => from <= last && arrive <= until))
    return "closed";

  // A stay goes by the rules of the season somebody arrives in. The season of
  // the last night can still say which day the house changes hands.
  const seasons = Array.from({ length: count }, (_, night) =>
    getSeason(place, addDays(arrive, night)),
  );
  const [first, end] = [seasons[0], seasons[count - 1]];
  if (!first || !end || seasons.includes(undefined)) return "no-price-yet";
  const isWrong = (day: string, { changeOn } = first) =>
    changeOn !== undefined && getWeekday(day) !== changeOn;
  if (isWrong(arrive)) return "wrong-day";
  if (count < getFewest(first)) return "too-short";
  if (isWrong(leave, end)) return "wrong-day";
}

/** The first thing that is wrong, or nothing. */
export function getProblem(place: Place, stay: Stay, today: string) {
  return getPartyProblem(place, stay) ?? getNightsProblem(place, stay, today);
}

/**
 * The nearest nights that work, never fewer than somebody wanted. A day earlier
 * or later counts as much as a night more. Of two that are as near, the one
 * with fewer nights comes first, and then the later one.
 */
function getNearest(
  place: Place,
  stay: Stay,
  today: string,
): Nights | undefined {
  const wanted = countNights(stay.arrive, stay.leave);
  let best: (Nights & { far: number; count: number }) | undefined;
  for (let shift = nearBy; shift >= -nearBy; shift--) {
    const arrive = addDays(stay.arrive, shift);
    const season = getSeason(place, arrive);
    const fewest = Math.max(wanted, season ? getFewest(season) : wanted);
    for (let count = fewest; count < fewest + nearBy; count++) {
      const far = Math.abs(shift) + count - wanted;
      if (best && (far > best.far || (far === best.far && count >= best.count)))
        break;
      const nights = { arrive, leave: addDays(arrive, count) };
      if (getNightsProblem(place, nights, today)) continue;
      best = { ...nights, far, count };
      break;
    }
  }
  return best && { arrive: best.arrive, leave: best.leave };
}

/** Why these people can't have this house, or nothing. Without nights only the
    beds and the dogs count. */
export function getWhyNot(
  place: Place,
  wish: Wish,
  { today }: Pick<Terms, "today">,
): WhyNot | undefined {
  const party = getPartyProblem(place, wish);
  // No other night has more beds.
  if (party) return { why: party };
  const { arrive, leave } = wish;
  if (!arrive || !leave) return;
  const stay = { ...wish, arrive, leave };
  const why = getNightsProblem(place, stay, today);
  if (!why) return;
  const instead = getNearest(place, stay, today);
  return instead ? { why, instead } : { why };
}
