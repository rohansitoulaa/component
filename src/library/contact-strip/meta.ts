import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Contact Strip",
  description:
    "One band that says who will pick up the phone right now, and when they go home.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "contact",
    "call to action",
    "phone number",
    "support hours",
    "who is on shift",
    "banner",
    "email",
    "software",
  ],
  whenToUse: [
    "A business where a person answers the phone at known hours.",
    "Between two sections, or as the last thing before the footer.",
  ],
  whenNotToUse: [
    "Nobody answers the phone. Use a contact form.",
    "A call centre. The names have to be true.",
  ],
  notes: [
    "Times are for the place where the phone is. A shift can run past midnight.",
    "Pass now from the server and a new one every minute or so.",
    "The business, people and number are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    time: {
      type: "slider",
      label: "Time of day",
      min: 0,
      max: 23,
      step: 1,
      default: 23,
      unit: ":00",
    },
    photo: { type: "switch", label: "Photo", default: false },
    tone: {
      type: "select",
      label: "Ground",
      values: ["dark", "muted"],
      default: "dark",
    },
  },
});
