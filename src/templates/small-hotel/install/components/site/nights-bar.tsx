"use client";

import { HeroBookingBar } from "@/library/hero-photo/hero-photo";
import { useNow } from "@/templates/shared/components/site/use-now";
import type { Clock } from "@/templates/shared/lib/site";
import { getLocalTime } from "@/templates/shared/lib/nights";

/** Two dates and the guests, for a booking system that takes them. */
export function NightsBar({
  clock,
  ...props
}: {
  clock: Clock;
  action: string;
  maxGuests: number;
  searchLabel: string;
  locale: string;
}) {
  const now = useNow(clock.now);
  return (
    <HeroBookingBar
      {...props}
      minDate={now ? getLocalTime(clock.timeZone, now).slice(0, 10) : undefined}
    />
  );
}
