import { fillAddress, type Engine } from "@/templates/shared/lib/hand-over";
import { to } from "@/templates/shared/lib/site";
import type { Hotel, Room } from "./hotel-type";
import type { Stay } from "./stay";

/** Where every "Book" leads. A booking system is only a step further. */
export function getBookHref(
  hotel: Pick<Hotel, "base">,
  room?: Pick<Room, "slug">,
) {
  return to(hotel, room ? `/book?room=${room.slug}` : "/book");
}

/** The page of the booking system, for the whole house or for one room. */
export function getBookingAddress(
  engine: Engine,
  stay: Stay,
  room?: Pick<Room, "bookingAddress">,
) {
  return fillAddress(room?.bookingAddress ?? engine, stay, engine.dateFormat);
}
