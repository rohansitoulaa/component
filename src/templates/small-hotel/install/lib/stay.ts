import { isStay } from "@/templates/shared/lib/nights";
import type { Hotel } from "./hotel-type";

/** What somebody asked for. The nights are both there, or neither. */
export type Stay = {
  arrive?: string;
  leave?: string;
  guests?: number;
  /** The slug of a room. */
  room?: string;
};

/** The guests, or undefined when it isn't a count this house has room for. */
export function readGuests(
  text: string,
  { maxGuests }: Pick<Hotel, "maxGuests">,
) {
  const guests = /^\d{1,2}$/.test(text) ? Number(text) : 0;
  return guests >= 1 && guests <= maxGuests ? guests : undefined;
}

/**
 * The nights, guests and room in the address of /book. Anybody can write one,
 * so what can't be right is dropped.
 */
export function readStay(
  search: Record<string, string | string[] | undefined>,
  hotel: Pick<Hotel, "maxGuests" | "rooms">,
  today: string,
): Stay {
  const get = (key: string) => {
    const value = search[key];
    return typeof value === "string" ? value : "";
  };
  const [arrive, leave] = [get("arrive"), get("leave")];
  return {
    ...(isStay(arrive, leave, today) && { arrive, leave }),
    guests: readGuests(get("guests"), hotel),
    room: hotel.rooms.find(({ slug }) => slug === get("room"))?.slug,
  };
}
