import { to } from "@/templates/shared/lib/site";
import { countNights } from "./dates";
import type { Engine, Hotel, Room } from "./hotel-type";
import type { Stay } from "./stay";

/** Where every "Book" leads. A booking system is only a step further. */
export function getBookHref(
  hotel: Pick<Hotel, "base">,
  room?: Pick<Room, "slug">,
) {
  return to(hotel, room ? `/book?room=${room.slug}` : "/book");
}

function writeDay(day: string, format: Engine["dateFormat"] = "YYYY-MM-DD") {
  const [year, month, date] = day.split("-");
  return format.replace("YYYY", year).replace("MM", month).replace("DD", date);
}

/**
 * The page of the booking system, with the nights if there are any. It is made
 * of what the hotel file says and of checked days and counts, so no address of
 * /book can make it lead anywhere else.
 */
export function getBookingAddress(
  engine: Engine,
  { arrive, leave, guests = 2 }: Stay,
  room?: Pick<Room, "bookingAddress">,
) {
  const { address, withNights } = room?.bookingAddress ?? engine;
  if (!withNights || !arrive || !leave) return address;
  const gaps: Record<string, string> = {
    arrive: writeDay(arrive, engine.dateFormat),
    leave: writeDay(leave, engine.dateFormat),
    nights: String(countNights(arrive, leave)),
    guests: String(guests),
  };
  return withNights.replace(/\{(arrive|leave|nights|guests)\}/g, (_, gap) =>
    encodeURIComponent(gaps[gap]),
  );
}
