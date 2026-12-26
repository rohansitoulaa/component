"use server";

import { countNights, getToday } from "@/templates/shared/lib/nights";
import { postForm } from "@/templates/shared/lib/post-form";
import { isTrapped } from "@/templates/shared/lib/trap";
import { agency } from "./agency";
import type { AskAnswer } from "./ask-answer";
import { api } from "./data/index";
import { readPlaces, readSearch } from "./search";
import { sayExtras, sayLength, sayMoney, sayNights, sayParty } from "./words";

const isEmail = (text: string) =>
  text.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);

/**
 * Checks the question again, because anybody can send one, and posts it. The
 * totals are worked out here and never taken from the form.
 */
export async function sendQuestion(form: FormData): Promise<AskAnswer> {
  if (isTrapped(form)) {
    console.info(
      "A question wasn't sent. The hidden field was filled in, probably by a bot.",
    );
    return { sent: false };
  }
  if (agency.booking.kind !== "request") return { sent: false };

  const get = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const today = getToday(agency);
  const wish = readSearch(
    Object.fromEntries(
      ["arrive", "leave", "adults", "children", "dogs"].map((key) => [
        key,
        get(key),
      ]),
    ),
    { today },
  );
  if (wish.isOver) return { sent: false, why: "over" };
  const { arrive, leave } = wish;
  const slugs = readPlaces(get("places"));
  const [name, email, note] = ["name", "email", "note"].map(get);
  if (!arrive || !leave || slugs.length === 0) return { sent: false };
  if (!name || name.length > 200 || !isEmail(email) || note.length > 2000) {
    return { sent: false };
  }

  const found = await api.getSome(slugs, wish);
  if (!found.ok) return { sent: false };
  const { places, gone } = found.data;
  const houses = places.flatMap(({ place, cost }, index) =>
    "total" in cost
      ? `${index + 1}. ${place.name}, ${sayMoney(agency, cost.total)}`
      : [],
  );
  // Never two of three without a word, because the order is the question.
  if (gone.length > 0 || houses.length < slugs.length) {
    return { sent: false, why: "changed" };
  }
  return postForm({
    houses: houses.join("\n"),
    nights: `${sayNights({ arrive, leave }, today)}, ${sayLength(countNights(arrive, leave))}`,
    arrive,
    leave,
    people: sayParty(wish),
    // Not in the totals. Whoever wants it says so in the note.
    extras: sayExtras(agency, places).join("\n"),
    name,
    email,
    note,
  });
}
