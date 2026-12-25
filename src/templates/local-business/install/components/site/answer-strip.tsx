"use client";

import { ContactStrip } from "@/library/contact-strip/contact-strip";
import type { Business } from "../../lib/business-type";
import { isOpen, type Clock } from "../../lib/site";
import { useNow } from "./use-now";

/** Who picks up right now. */
export function AnswerStrip({
  clock,
  answers,
  phone,
  email,
  tone,
}: {
  clock: Clock;
  answers: Pick<Business["answers"], "always" | "open" | "closed">;
  phone: Business["phone"];
  email: string;
  tone: "dark" | "muted";
}) {
  const now = useNow(clock.now);
  const line = !now
    ? answers.always
    : isOpen(clock, now)
      ? answers.open
      : answers.closed;

  return (
    <ContactStrip
      // The section doesn't know weekdays, so it only gets the line.
      shifts={[]}
      now="00:00"
      fallback={line}
      phone={phone}
      email={email}
      tone={tone}
    />
  );
}
