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
  const text = sent ? words.sent : words.notSent;
  // Without a number there is nothing to press beside it.
  if (!phone) {
    return (
      <section className="bg-muted px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20">
        <h1 className="mx-auto max-w-7xl text-4xl font-semibold tracking-[-0.02em] text-balance md:text-5xl">
          <span className="block max-w-[28ch]">{text}</span>
        </h1>
        {email && (
          <p className="mx-auto mt-6 max-w-7xl text-lg">
            <a
              href={`mailto:${email}`}
              className="inline-flex min-h-11 items-center rounded-md underline underline-offset-4 wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {email}
            </a>
          </p>
        )}
      </section>
    );
  }
  return (
    <ContactStrip
      headingLevel={1}
      shifts={[]}
      now="00:00"
      fallback={text}
      phone={phone}
      email={email}
      tone="muted"
    />
  );
}
