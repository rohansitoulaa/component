import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Simple Contact",
  description:
    "A contact form that starts with what happened. The answer changes the fields, the button and what comes next.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "contact form",
    "contact us",
    "support form",
    "complaint",
    "returns",
    "broken order",
    "help",
    "topic picker",
    "shop",
  ],
  whenToUse: [
    "A shop or a small business where people write for two or three known reasons.",
  ],
  whenNotToUse: [
    "Booking a date or a visit.",
    "A long application. Every topic should fit on one screen.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts. The fields of every topic are there then, so check on the server which ones its topic needs.",
    "onSend can return a promise. Reject it when the message wasn't accepted, and give the request a time limit so the button can't wait for ever.",
    "Topics whose fields share a name share what was typed, so an order number survives a change of mind.",
    'A field without required can stay empty. Say so in its label, as in "A photo, if you have one".',
    "Check everything again on the server, the photo's type and size too, and limit how often one person can send.",
    "The pot in the demo is by Tom Crew, on Unsplash. The business and the orders are made up.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  preview: "page",
  options: {
    topic: {
      type: "select",
      label: "What happened",
      values: ["broken", "wrong", "other"],
      default: "broken",
    },
    sending: {
      type: "select",
      label: "Sending",
      values: ["works", "fails"],
      default: "works",
    },
    photoUpload: { type: "switch", label: "Photo field", default: true },
    image: { type: "switch", label: "Picture", default: true },
  },
});
