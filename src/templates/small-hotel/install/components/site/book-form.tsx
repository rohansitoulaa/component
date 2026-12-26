"use client";

import { useState } from "react";
import {
  ContactBooking,
  type ContactBookingRoom,
} from "@/library/contact-booking/contact-booking";
import { cn } from "@/lib/utils";
import { trapField } from "@/templates/shared/lib/trap";
import { getRingBack, type Clock } from "@/templates/shared/lib/site";
import type { BookAnswer } from "@/templates/shared/lib/nights";
import type { Copy, Hotel } from "../../lib/hotel-type";
import type { Stay } from "../../lib/stay";

/**
 * The calendar of the section, with every word replaced that would claim to
 * know which rooms are gone. Nobody told the site.
 */
export function BookForm({
  words,
  phone,
  clock,
  currency,
  today,
  stay,
  firstRoom,
  closed,
  lowWaters,
  tideWords,
  minNights,
  maxGuests,
  rooms,
  privacyHref,
  onSend,
  action,
}: {
  words: Copy["book"];
  phone: Hotel["phone"];
  clock: Clock;
  currency: string;
  today: string;
  stay: Stay;
  /** What is picked when the address names no room. */
  firstRoom?: string;
  /** Nights when the house is shut, as YYYY-MM-DD. */
  closed: string[];
  /** The time by the day, only where the tides are known. */
  lowWaters?: Record<string, string>;
  tideWords: Copy["tides"];
  minNights?: number;
  maxGuests: number;
  rooms: (ContactBookingRoom & { inSentence?: string })[];
  privacyHref?: string;
  onSend: (form: FormData) => Promise<BookAnswer>;
  action?: string;
}) {
  /** From the moment it was sent, because the hour goes on. */
  const [answer, setAnswer] = useState({ day: "", when: "" });
  const { arrive, leave, guests, room } = stay;
  /** "Any room" in the list is "any room" in a sentence. */
  const say = (text: string, name: string) =>
    text.replace(
      "{room}",
      rooms.find((one) => one.name === name)?.inSentence ?? name,
    );

  const privacy = (
    <>
      {words.privacy}
      {privacyHref && (
        <>
          {" "}
          <a
            href={privacyHref}
            className="rounded-sm text-foreground underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Privacy
          </a>
        </>
      )}
    </>
  );

  return (
    <>
      <ContactBooking
        headingLevel={1}
        className={cn(
          "peer",
          // The rooms are a long list, so the nights stay beside it, under the header.
          "lg:[@media(min-height:50rem)]:[&_form>div>div:has(table)]:sticky lg:[@media(min-height:50rem)]:[&_form>div>div:has(table)]:top-24",
          // No room for a sixth week on a phone, where the guests come next.
          "max-md:[&_div:has(>table)]:min-h-0",
        )}
        title={words.title}
        description={(name) =>
          rooms.some((one) => one.name === name && !one.inSentence)
            ? say(words.introRoom, name ?? "")
            : words.intro
        }
        today={today}
        unavailable={closed}
        rooms={rooms}
        dayNote={
          lowWaters &&
          ((day) => {
            const time = lowWaters[day];
            return time
              ? {
                  text: time,
                  label: `${tideWords.low.toLocaleLowerCase(clock.locale)} ${time}`,
                }
              : undefined;
          })
        }
        dayNoteLabel={tideWords.calendar}
        minNights={minNights}
        maxGuests={maxGuests}
        defaultStay={arrive && leave ? { arrive, leave } : undefined}
        defaultGuests={guests}
        defaultRoom={room ?? firstRoom}
        onlyDefaultRoom={room !== undefined}
        locale={clock.locale}
        currency={currency}
        note={
          <>
            {words.note}
            <span className="hidden lg:block">{privacy}</span>
          </>
        }
        action={action}
        trap={trapField}
        onRequest={async (request) => {
          const form = new FormData();
          for (const key of [
            "arrive",
            "leave",
            "guests",
            "room",
            "name",
            "email",
          ] as const) {
            form.set(key, String(request[key]));
          }
          if (request.trapped) form.set(trapField, request.trapped);
          const { sent, today } = await onSend(form);
          if (today) return { today };
          if (!sent) throw new Error("Not sent");
          setAnswer({
            day: new Intl.DateTimeFormat(clock.locale, {
              weekday: "short",
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            })
              .format(new Date(`${request.arrive}T00:00Z`))
              .replace(",", ""),
            when: getRingBack(
              clock,
              clock.now ? new Date(clock.now) : new Date(),
            ),
          });
        }}
        text={{
          full: words.closedDay,
          leaveOnly: words.closedLeave,
          across: words.closedBetween,
          taken: words.closed,
          noRoom: words.closed,
          tooShort: (nights) => words.tooShort.replace("{nights}", `${nights}`),
          past: words.over,
          justTaken: () => words.closed,
          noRoomForGuests: words.tooMany.replace("{phone}", phone.label),
          change: words.change,
          otherNights: (from, to) =>
            words.otherNights.replace("{from}", from).replace("{to}", to),
          ask: (room) => (room ? say(words.ask, room) : words.askNoRoom),
          sent: (room) =>
            say(words.sent, room)
              .replace("{day}", answer.day)
              .replace("{when}", answer.when),
          failed: words.failed.replace("{phone}", phone.label),
        }}
      />
      {/* Under the form on a phone, where the button stays in view with its
          own line. Once it is sent, the form is gone and this with it. */}
      <p className="bg-background px-4 pt-4 pb-12 text-sm text-pretty text-muted-foreground md:px-8 md:pt-0 md:pb-16 lg:hidden [.peer:not(:has([type=email]))~&]:hidden">
        {privacy}
      </p>
    </>
  );
}
