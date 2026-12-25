import { countNights, isDay } from "./dates";
import type { RequestAnswer } from "@/templates/shared/lib/post-form";
import type { Hotel } from "./hotel-type";

/** The most nights an address can ask for. */
const mostNights = 28;

/** What somebody asked for. The nights are both there, or neither. */
export type Stay = {
  arrive?: string;
  leave?: string;
  guests?: number;
  /** The slug of a room. */
  room?: string;
};

/** Too few nights, a night when the house is shut, or a day that has ended. */
export const nightProblems = ["too-short", "closed", "over"] as const;
export type NightProblem = (typeof nightProblems)[number];

export type BookAnswer = RequestAnswer & {
  why?: NightProblem;
  /** At the hotel, when it is "over". The page may be from yesterday. */
  today?: string;
};

/** Whether somebody could stay for these nights, as far as a calendar knows. */
export function isStay(
  arrive: string,
  leave: string,
  today: string,
  most = mostNights,
) {
  if (!isDay(arrive) || !isDay(leave) || arrive < today) return false;
  const nights = countNights(arrive, leave);
  return nights >= 1 && nights <= most;
}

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
