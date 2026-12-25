import { to } from "@/templates/shared/lib/site";
import { getBookHref } from "./booking";
import type { Hotel, Room } from "./hotel-type";

export type RoomWithPage = Room & Required<Pick<Room, "page" | "photos">>;

export function hasPage(room: Room): room is RoomWithPage {
  return Boolean(room.page && room.photos?.length);
}

/** Its page, or the question about it. */
export function getRoomHref(hotel: Pick<Hotel, "base">, room: Room) {
  return hasPage(room)
    ? to(hotel, `/rooms/${room.slug}`)
    : getBookHref(hotel, room);
}
