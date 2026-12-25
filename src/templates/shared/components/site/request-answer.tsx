import { ContactStrip } from "@/library/contact-strip/contact-strip";
import type { Site } from "../../lib/site-type";

/** What a form without scripts leads to. With them, the answer is in the form. */
export function RequestAnswer({
  site: { owner, phone, email },
  sent,
  words = {
    sent: `${owner} has your number and will ring you.`,
    notSent: "That didn’t send. Ring this number instead.",
  },
}: {
  site: Pick<Site, "owner" | "phone" | "email">;
  sent: boolean;
  /** What it says, for a form that asks for something other than a number. */
  words?: { sent: string; notSent: string };
}) {
  return (
    <ContactStrip
      headingLevel={1}
      shifts={[]}
      now="00:00"
      fallback={sent ? words.sent : words.notSent}
      phone={phone}
      email={email}
      tone="muted"
    />
  );
}
