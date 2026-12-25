import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Booking Card",
  description:
    "Pick a day, then one of its free times, and book. The plate slides to the chosen day and full days are crossed out.",
  category: "Cards",
  tags: [
    "appointment",
    "booking",
    "schedule",
    "calendar",
    "time slot",
    "availability",
    "reservation",
    "date",
    "salon",
    "table booking",
  ],
  whenToUse: [
    "Appointments, tables and visits with a handful of free times a day.",
  ],
  whenNotToUse: ["Dates months ahead, or a stay with a first and last night."],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts. Every free day is listed then.",
    "A day without times is crossed out and can't be chosen.",
    "Return a promise from onBook and the button waits for it. A failed one keeps the choice and shows errorLabel.",
    "Dates and times are shown as written, never moved to the reader's time zone.",
    "The card keeps the height of its fullest day, so the button never moves.",
    "Labels stay on one line. On a 280px card the button has room for about 25 characters.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    hourCycle: {
      type: "select",
      label: "Clock",
      values: ["h12", "h23"],
      default: "h12",
    },
    bookLabel: {
      type: "select",
      label: "Button",
      values: ["Book", "Book a table", "Reserve"],
      default: "Book",
    },
  },
});
