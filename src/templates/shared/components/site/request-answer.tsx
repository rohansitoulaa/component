import { ContactStrip } from "@/library/contact-strip/contact-strip";
import type { Site } from "../../lib/site-type";

/** What a form without scripts leads to. With them, the answer is in the form. */
export function RequestAnswer({
  site: { owner, phone, email },
  sent,
}: {
  site: Pick<Site, "owner" | "phone" | "email">;
  sent: boolean;
}) {
  return (
    <ContactStrip
      headingLevel={1}
      shifts={[]}
      now="00:00"
      fallback={
        sent
          ? `${owner} has your number and will ring you.`
          : "That didn’t send. Ring this number instead."
      }
      phone={phone}
      email={email}
      tone="muted"
    />
  );
}
