"use client";

import { useState } from "react";
import {
  ContactBooking,
  type ContactBookingRoom,
} from "@/library/contact-booking/contact-booking";
import type { RequestAnswer } from "@/templates/shared/lib/post-form";
import { trapField } from "@/templates/shared/lib/trap";
import { getRingBack, type Clock } from "@/templates/shared/lib/site";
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
  /** Nights when the house is shut, as YYYY-MM-DD. */
  closed: string[];
  /** The time by the day, only where the tides are known. */
  lowWaters?: Record<string, string>;
  tideWords: Copy["tides"];
  minNights?: number;
  maxGuests: number;
  rooms: ContactBookingRoom[];
  privacyHref?: string;
  onSend: (form: FormData) => Promise<RequestAnswer>;
  action?: string;
}) {
  /** From the moment it was sent, because the hour goes on. */
  const [answer, setAnswer] = useState({ day: "", when: "" });
  const { arrive, leave, guests, room } = stay;

  return (
    <>
      <ContactBooking
        headingLevel={1}
        // The rooms are a long list, so the nights stay beside it.
        className="lg:[@media(min-height:50rem)]:[&_form>div>div:has(table)]:sticky lg:[@media(min-height:50rem)]:[&_form>div>div:has(table)]:top-8"
        title={words.title}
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
        defaultRoom={room}
        locale={clock.locale}
        currency={currency}
        note={words.note}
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
          const { sent } = await onSend(form);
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
          justTaken: () => words.closed,
          noRoomForGuests: words.tooMany,
          otherNights: (from, to) =>
            words.otherNights.replace("{from}", from).replace("{to}", to),
          ask: (room) =>
            room ? words.ask.replace("{room}", room) : words.askNoRoom,
          sent: (room) =>
            words.sent
              .replace("{room}", room)
              .replace("{day}", answer.day)
              .replace("{when}", answer.when),
          failed: words.failed.replace("{phone}", phone.label),
        }}
      />
      <div className="bg-background px-4 pt-4 pb-12 text-sm text-pretty text-muted-foreground md:px-8 md:pt-0 md:pb-16 xl:px-20">
        {/* Under the form, which has the end of the page to itself. */}
        <p className="mx-auto w-full max-w-7xl lg:pl-[calc((100%+2rem)*7/12)]">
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
        </p>
      </div>
    </>
  );
}
