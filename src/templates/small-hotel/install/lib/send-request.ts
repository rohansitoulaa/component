"use server";

import { postForm } from "@/templates/shared/lib/post-form";
import { isTrapped } from "@/templates/shared/lib/trap";
import {
  countNights,
  getClosedNights,
  getToday,
  isDay,
  isStay,
  type BookAnswer,
} from "@/templates/shared/lib/nights";
import { hotel } from "./hotel";
import { getOtherChoices } from "./rooms";
import { readGuests } from "./stay";

/** The most nights the calendar lets somebody pick. */
const mostNights = 366;

/** What the desk reads: a room by its name, any of them, or two. */
function readRoom(id: string, guests: number) {
  const { any, two } = getOtherChoices(hotel);
  if (id === "any" && any) {
    // Without scripts the choice for two rooms can't come up by itself.
    return two && guests > any.sleeps ? two : any;
  }
  if (id === "two") return two;
  return hotel.rooms.find(({ slug }) => slug === id);
}

/** What is wrong with the nights, when the guest can do something about it. */
function checkNights(form: FormData): Omit<BookAnswer, "sent"> | undefined {
  const [arrive, leave] = [form.get("arrive"), form.get("leave")].map(String);
  if (!isDay(arrive) || !isDay(leave) || leave <= arrive) return;
  const today = getToday(hotel);
  if (arrive < today) return { why: "over", today };
  if (countNights(arrive, leave) < (hotel.minNights ?? 1)) {
    return { why: "too-short" };
  }
  const isClosed = getClosedNights(hotel).some(
    (night) => night >= arrive && night < leave,
  );
  return isClosed ? { why: "closed" } : undefined;
}

/** What was sent, or undefined when something in it can't be right. */
function readRequest(form: FormData) {
  const get = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const [arrive, leave, name, email] = ["arrive", "leave", "name", "email"].map(
    get,
  );
  const guests = readGuests(get("guests"), hotel);
  const room = guests && readRoom(get("room"), guests);

  if (!room || !guests) return;
  if (!isStay(arrive, leave, getToday(hotel), mostNights)) return;
  if (!name || name.length > 200) return;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return;
  }
  return {
    arrive,
    leave,
    nights: String(countNights(arrive, leave)),
    room: room.name,
    guests: String(guests),
    name,
    email,
  };
}

/** Checks the question again, because anybody can send one, and posts it. */
export async function sendRequest(form: FormData): Promise<BookAnswer> {
  if (isTrapped(form)) {
    console.info(
      "A request wasn't sent. The hidden field was filled in, probably by a bot.",
    );
    return { sent: false };
  }
  if (hotel.booking.kind !== "request") return { sent: false };
  const wrong = checkNights(form);
  if (wrong) return { sent: false, ...wrong };
  const request = readRequest(form);
  return request ? postForm(request) : { sent: false };
}
