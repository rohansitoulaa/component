import type { Leftover } from "@/templates/shared/lib/find-leftovers";
import { getLeftovers } from "@/templates/shared/lib/launch";
import { addDays, getToday } from "@/templates/shared/lib/nights";
import { hotel } from "./hotel";
import type { Hotel } from "./hotel-type";

/** What only a hotel has to check. */
export function getHotelChecks(hotel: Hotel): Leftover[] {
  const { booking, rooms, tides, look, copy } = hotel;
  const systems = [
    ...(booking.kind === "engine" ? [booking] : []),
    ...rooms.flatMap(({ bookingAddress }) => bookingAddress ?? []),
  ];
  const lastDay =
    tides &&
    (tides.source === "made-up"
      ? undefined
      : [
          tides.source.until,
          tides.times.at(-1)?.time.slice(0, 10) ?? "",
        ].sort()[0]);

  return [
    ...(systems.some((system) =>
      [system.address, system.withNights].some((text) => text?.includes("<")),
    )
      ? [
          {
            text: "An address of the booking system with a <gap> to fill in",
            hides: true,
          },
        ]
      : []),
    ...(tides?.source === "made-up"
      ? [
          {
            text: "Made-up tide times, which a production build leaves out: tides",
            hides: false,
          },
        ]
      : []),
    ...(lastDay !== undefined && lastDay < addDays(getToday(hotel), 30)
      ? [
          {
            text: `The tide times end on ${lastDay || "no day"}. After that the pages say to ask at the desk`,
            hides: false,
          },
        ]
      : []),
    ...(look.footer === "letter" && copy.letter && !process.env.NEWSLETTER_URL
      ? [
          {
            text: "NEWSLETTER_URL isn't set, so the footer is the simple one",
            hides: false,
          },
        ]
      : []),
  ];
}

/** What has to go or is missing before this site can go live. */
export const leftovers = getLeftovers(hotel, {
  // Take one out if it is really a name of the client's.
  words: ["Tidewaiter", "Saltreath", "Maud", "Customs House"],
  checks: getHotelChecks(hotel),
  hasForm: hotel.booking.kind === "request",
});

/** Search engines may only show a site without anything made up. */
export const isReady = !leftovers.some(({ hides }) => hides);
