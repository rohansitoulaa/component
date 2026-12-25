"use client";

import Image from "next/image";
import { ContactSimple } from "./contact-simple";

export function BrokenPot() {
  return (
    <ContactSimple
      title="Did it arrive in one piece?"
      topics={[
        {
          value: "broken",
          label: "It’s broken",
          fields: [
            {
              name: "order",
              label: "Order number",
              required: "We need the order number. It’s on the packing slip.",
              inputMode: "numeric",
            },
            { name: "photo", label: "A photo, if you have one", type: "photo" },
          ],
          submitLabel: "Send me a new one",
          sentText: "A new one goes out with Thursday’s post.",
        },
        {
          value: "other",
          label: "Something else",
          fields: [
            {
              name: "email",
              label: "Your email",
              type: "email",
              required: "We need an email to write back to.",
              autoComplete: "email",
            },
            {
              name: "message",
              label: "What is it?",
              type: "area",
              required: "Tell us what it’s about first.",
            },
          ],
          submitLabel: "Send it",
          sentText: "We’ll write back tomorrow.",
        },
      ]}
      // Takes the same fields without scripts.
      action="/api/help"
      onSend={async ({ topic, values, files }) => {
        const body = new FormData();
        body.set("topic", topic);
        for (const [name, value] of Object.entries(values)) {
          body.set(name, value);
        }
        for (const [name, file] of Object.entries(files)) body.set(name, file);
        const response = await fetch("/api/help", {
          method: "POST",
          body,
          signal: AbortSignal.timeout(20_000),
        });
        if (!response.ok) throw new Error("Not sent");
      }}
      image={
        <Image
          src="/photos/collapsed-pot.jpg"
          alt="A torn, collapsed pot"
          width={1200}
          height={1500}
        />
      }
    />
  );
}
