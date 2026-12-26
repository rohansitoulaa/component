"use client";

import { ContactStrip } from "@/library/contact-strip/contact-strip";
import type { ReachableSite } from "../../lib/site-type";
import { fillTime, isOpen, type Clock } from "../../lib/site";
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
  answers: Pick<ReachableSite["answers"], "always" | "open" | "closed">;
  phone: ReachableSite["phone"];
  email: string;
  tone: "dark" | "muted";
}) {
  const now = useNow(clock.now);
  const line = !now
    ? answers.always
    : isOpen(clock, now)
      ? fillTime(answers.open, clock, now)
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
