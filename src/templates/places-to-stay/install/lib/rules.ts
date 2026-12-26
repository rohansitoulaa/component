import { addDays, countNights } from "@/templates/shared/lib/nights";
import type {
  Nights,
  Party,
  Place,
  Reason,
  Stay,
  Terms,
  WhyNot,
  Wish,
} from "./places-type";

/* Who can have which nights, as far as the file says. Nobody told the site
   whether somebody else already has them, so nothing here means "free". */

/** How many days earlier or later, and how many nights more, it offers. */
const nearBy = 7;

export function getSeason({ seasons }: Pick<Place, "seasons">, night: string) {
  return seasons.find(({ from, until }) => from <= night && night <= until);
}

function getPartyProblem(
  place: Place,
  { adults, children, dogs }: Party,
): Reason | undefined {
  if (adults + children > place.sleeps) return "too-many-people";
  if (dogs > place.dogs) return "no-dogs";
}

const getWeekday = (day: string) => new Date(`${day}T00:00Z`).getUTCDay();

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
  if (count < first.minNights) return "too-short";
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
    const fewest = Math.max(
      wanted,
      getSeason(place, arrive)?.minNights ?? wanted,
    );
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
