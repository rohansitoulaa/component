import { addDays, getToday } from "@/templates/shared/lib/nights";
import type { Hotel, Tide, Tides } from "./hotel-type";

/**
 * The tides a page may show. People walk out onto the mud by them, so a
 * production build never has made-up ones, and there is no setting for that.
 * Nothing here works out a time: what isn't in the table isn't shown.
 */
export function getTides({ tides }: Pick<Hotel, "tides">): Tides | undefined {
  const isMadeUp = tides?.source === "made-up";
  return isMadeUp && process.env.NODE_ENV === "production" ? undefined : tides;
}

/** The weeks around today, so a browser doesn't get the table of a whole year. */
export function getNearTides(
  tides: Tides | undefined,
  hotel: Pick<Hotel, "timeZone" | "now">,
): Pick<Tides, "times" | "notes"> | undefined {
  if (!tides) return undefined;
  const today = getToday(hotel);
  const [from, until] = [addDays(today, -1), addDays(today, 45)];
  const isNear = (day: string) => day >= from && day <= until;
  return {
    times: tides.times.filter(({ time }) => isNear(time.slice(0, 10))),
    notes:
      tides.notes &&
      Object.fromEntries(
        Object.entries(tides.notes).filter(([day]) => isNear(day)),
      ),
  };
}

export type NearTides = NonNullable<ReturnType<typeof getNearTides>>;

/** What a guest can know about the water today, or undefined when it isn't in the table. */
export function getWater({ times, notes }: NearTides, now: string) {
  const today = now.slice(0, 10);
  const isToday = ({ time }: Tide) => time.startsWith(today);
  const tides = times.filter(
    ({ time }) => time >= today && time < `${addDays(today, 1)}T12:00`,
  );
  if (!tides.some(isToday) || !tides.some(({ time }) => time >= now)) return;
  return {
    /** Today's, and the first ones of tomorrow. */
    tides,
    note: notes?.[today],
    /** The next low water that is still today, as HH:MM. */
    low: tides
      .find((tide) => isToday(tide) && tide.type === "low" && tide.time >= now)
      ?.time.slice(11),
  };
}

/** The first low water after eight in the morning, as HH:MM, by its day. */
export function getLowWaters({ times }: Pick<Tides, "times">) {
  const days: Record<string, string> = {};
  for (const { time, type } of times) {
    const [day, hour] = time.split("T");
    if (type === "low" && hour >= "08:00") days[day] ??= hour;
  }
  return days;
}
