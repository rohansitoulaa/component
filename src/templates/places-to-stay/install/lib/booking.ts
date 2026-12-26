import { fillAddress } from "@/templates/shared/lib/hand-over";
import type { Agency } from "./agency-type";
import type { Place, Wish } from "./places-type";

/** Where the booking system opens this house, or nothing when a person answers. */
export function getBooking(
  { booking, copy: { engine } }: Pick<Agency, "booking" | "copy">,
  place: Pick<Place, "bookingAddress">,
  { arrive, leave, adults, children }: Wish,
) {
  if (booking.kind !== "engine") return;
  const address = place.bookingAddress ?? booking;
  return {
    label: engine.open,
    href: fillAddress(
      address,
      { arrive, leave, guests: adults + children },
      booking.dateFormat,
    ),
    note: address.withNights ? engine.note : engine.noteNoNights,
  };
}
