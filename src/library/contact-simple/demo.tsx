"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { ContactSimple, type ContactSimpleField } from "./contact-simple";
import type meta from "./meta";

const order: ContactSimpleField = {
  name: "order",
  label: "Order number",
  required: "We need the order number. It’s on the packing slip.",
  inputMode: "numeric",
  autoComplete: "off",
};

const topics: {
  value: string;
  label: string;
  fields: ContactSimpleField[];
  submitLabel: string;
  sentText: string;
}[] = [
  {
    value: "broken",
    label: "It’s broken",
    fields: [
      order,
      {
        name: "broken",
        label: "What broke?",
        required: "Tell us which pot, so we wrap the right one.",
        autoComplete: "off",
      },
      { name: "photo", label: "A photo, if you have one", type: "photo" },
    ],
    submitLabel: "Send me a new one",
    sentText:
      "A new one goes out with Thursday’s post. Keep the pieces, they’re good in plant pots.",
  },
  {
    value: "wrong",
    label: "It’s the wrong one",
    fields: [
      order,
      {
        name: "wrong",
        label: "What was in the box?",
        required: "Tell us what you got, so we know whose it is.",
        autoComplete: "off",
      },
      { name: "photo", label: "A photo, if you have one", type: "photo" },
    ],
    submitLabel: "Send the right one",
    sentText:
      "The right one goes out with Thursday’s post. There’s a label in the box to send the other back.",
  },
  {
    value: "other",
    label: "Something else",
    fields: [
      {
        name: "email",
        label: "Your email",
        type: "email",
        required: "We need your email to write back.",
        autoComplete: "email",
      },
      {
        name: "message",
        label: "What is it?",
        type: "area",
        required: "Write a line or two first.",
      },
    ],
    submitLabel: "Send it",
    sentText: "We read these with the first coffee, so you’ll hear tomorrow.",
  },
];

const noPhoto = topics.map((topic) => ({
  ...topic,
  fields: topic.fields.filter(({ type }) => type !== "photo"),
}));

export default function Demo({
  topic,
  image,
  photoUpload,
  sending,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <ContactSimple
      {...props}
      // A new choice in the panel starts the form again.
      key={topic}
      className="w-full"
      title="Did it arrive in one piece?"
      topics={photoUpload ? topics : noPhoto}
      defaultTopic={topic}
      noScript="This needs JavaScript. Write to hello@dunnock.example with your order number instead."
      onSend={async () => {
        await new Promise((done) => setTimeout(done, 1400));
        if (sending === "fails") throw new Error("Not sent");
      }}
      image={
        image && (
          <Image
            src={photo("collapsed", 1600)}
            alt="A torn, collapsed pot against a dark wall"
            fill
            // It is wide and shown tall, so it needs more than its box.
            sizes="(min-width: 1440px) 860px, (min-width: 768px) 68vw, 100vw"
            className="object-[30%_55%]"
          />
        )
      }
    />
  );
}
