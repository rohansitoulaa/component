"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SettingsForm } from "./settings-form";

const wait = () => new Promise((done) => setTimeout(done, 1200));

export default function Demo({
  layout,
  saving,
  danger,
}: DemoProps<typeof meta>) {
  return (
    <SettingsForm
      layout={layout}
      title="Your account"
      // A preview is left all the time.
      warnOnLeave={false}
      noScript="Saving needs JavaScript here. Write to hello@leftnote.example and we’ll change it for you."
      onSave={async (_group, values) => {
        await wait();
        if (saving === "fails") throw new Error("Not saved");
        if (values.email === "odile@alderstreet.example") {
          return { email: "That’s Odile’s. Which one is yours?" };
        }
      }}
      groups={[
        {
          id: "you",
          title: "You",
          description: "The night shift sees your name under what you write.",
          fields: [
            {
              name: "name",
              label: "Name",
              value: "Marcus Bell",
              required: "They need something to call you.",
              autoComplete: "name",
              narrow: true,
            },
            {
              name: "phone",
              label: "Phone",
              type: "tel",
              value: "(503) 555-0142",
              autoComplete: "tel",
              narrow: true,
            },
            {
              name: "email",
              label: "Email",
              type: "email",
              value: "marcus@alderstreet.example",
              required: "Without it you can’t sign in.",
              autoComplete: "email",
            },
          ],
        },
        {
          id: "night",
          title: "While you’re asleep",
          description: "Everything else waits until you open the notes.",
          fields: [
            {
              name: "broken",
              label: "Ring me when something breaks",
              hint: "Freezers, ovens and the back door.",
              type: "switch",
              value: true,
            },
            {
              name: "questions",
              label: "Ring me when there’s a question",
              type: "switch",
              value: false,
            },
            {
              name: "from",
              label: "Only after",
              type: "select",
              value: "05",
              options: [
                { value: "00", label: "Any hour" },
                { value: "04", label: "04:00" },
                { value: "05", label: "05:00" },
                { value: "06", label: "06:00" },
              ],
              narrow: true,
            },
          ],
        },
      ]}
      danger={
        danger
          ? {
              title: "No way back",
              items: [
                {
                  title: "Leave Alder Street",
                  description:
                    "Your notes stay with the kitchen. You won’t see new ones.",
                  label: "Leave",
                  confirm: {
                    title: "Leave Alder Street?",
                    description:
                      "Only Odile can let you back in, and she’s asleep until three.",
                    confirmLabel: "Leave the kitchen",
                    cancelLabel: "Stay",
                  },
                  onConfirm: wait,
                },
                {
                  title: "Delete your account",
                  description:
                    "In all your kitchens. Your notes stay, without your name.",
                  label: "Delete account",
                  confirm: {
                    title: "Delete your account?",
                    description:
                      "You leave Alder Street and Pier Nine, and your name comes off 212 notes.",
                    confirmLabel: "Delete my account",
                    cancelLabel: "Keep it",
                  },
                  onConfirm: wait,
                },
              ],
            }
          : undefined
      }
    />
  );
}
