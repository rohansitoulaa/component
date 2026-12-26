"use client";

import { TideTile } from "@/library/bento-grid/bento-grid";
import { useNow } from "@/templates/shared/components/site/use-now";
import type { Clock } from "@/templates/shared/lib/site";
import { getLocalTime } from "@/templates/shared/lib/nights";
import { getWater, type NearTides } from "../../lib/tides";

/** The water of today, once the page knows what day it is. */
function useWater(clock: Clock, tides?: NearTides) {
  const date = useNow(clock.now);
  if (!date || !tides) return undefined;
  const now = getLocalTime(clock.timeZone, date);
  const water = getWater(tides, now);
  return water && { ...water, now };
}

/** In the menu: today's low water, or when somebody is at the desk. */
export function WaterLine({
  clock,
  tides,
  text,
  fallback,
}: {
  clock: Clock;
  tides?: NearTides;
  /** {time} is the low water. */
  text: string;
  fallback: string;
}) {
  const water = useWater(clock, tides);
  if (!water?.low) return fallback;
  return [text.replace("{time}", water.low), water.note]
    .filter(Boolean)
    .join(" ");
}

/** For a tile on the home page. It never guesses: a day without a time says so. */
export function WaterTile({
  clock,
  tides,
  words: { low, high, ask },
}: {
  clock: Clock;
  tides: NearTides;
  words: { low: string; high: string; ask: string };
}) {
  const water = useWater(clock, tides);
  return (
    // As high as the curve, so nothing moves when it comes.
    <div className="flex min-h-56 grow flex-col">
      {water ? (
        <TideTile
          tides={water.tides}
          now={water.now}
          lowLabel={low}
          highLabel={high}
          locale={clock.locale}
        >
          {water.note}
        </TideTile>
      ) : (
        <p>{ask}</p>
      )}
    </div>
  );
}
