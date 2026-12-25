import { to } from "@/templates/shared/lib/site";
import { getBookHref } from "./booking";
import type { Copy, Hotel, Room } from "./hotel-type";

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

/** What somebody can ask for besides one room by its number. */
export type OtherChoice = Copy["book"]["any"] & {
  id: "any" | "two";
  price: { amount: number; from?: boolean; upTo?: number };
  sleeps: number;
};

/** One of `count` rooms, whichever it turns out to be. */
function getChoice(
  id: OtherChoice["id"],
  words: Copy["book"]["any"],
  rooms: Room[],
  count: number,
): OtherChoice {
  const amounts = rooms.map(({ price }) => price.amount).sort((a, b) => a - b);
  const add = (some: number[]) => some.reduce((sum, one) => sum + one, 0);
  const [low, high] = [
    add(amounts.slice(0, count)),
    add(amounts.slice(-count)),
  ];
  return {
    ...words,
    id,
    // The highest price isn't known where one depends on the season.
    price: rooms.some(({ price }) => price.from)
      ? { amount: low, from: true }
      : { amount: low, upTo: high > low ? high : undefined },
    sleeps: add(
      rooms
        .map(({ sleeps }) => sleeps)
        .sort((a, b) => b - a)
        .slice(0, count),
    ),
  };
}

/** Nobody knows which room is left, so the first choice is any of them. */
export function getOtherChoices({
  rooms,
  maxGuests,
  copy,
}: Pick<Hotel, "rooms" | "maxGuests" | "copy">) {
  if (rooms.length < 2) return {};
  const any = getChoice("any", copy.book.any, rooms, 1);
  return {
    any,
    /** Only for more guests than the largest room takes. */
    two:
      maxGuests > any.sleeps
        ? getChoice("two", copy.book.two, rooms, 2)
        : undefined,
  };
}
