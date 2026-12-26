import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Date Picker",
  description:
    "Asks for one day or a first and a last one. People type it or pick it in a calendar, and it is written out so nobody mixes up day and month.",
  category: "Inputs",
  tags: [
    "date",
    "date picker",
    "calendar",
    "date range",
    "check in",
    "check out",
    "deadline",
    "birthday",
    "form",
  ],
  whenToUse: [
    "A day in a form, such as a visit, a deadline or a birthday.",
    "A stay or a report, with a first and a last day.",
  ],
  whenNotToUse: [
    "A whole page for booking a room or a call. Use Contact Booking.",
    "A time of day. Use Time Picker.",
  ],
  notes: [
    "Days go in and out as plain text, such as 2027-06-18, so no time zone can move them.",
    "18/6, 18.06.27, 18062027 and 18 June are all read. Day and month follow the visitor's language, unless you set one.",
    "In the calendar the arrow keys go by day and week, Page Up and Page Down by month, and with Shift by year.",
    "With `minNights` or `maxNights`, days that can't end the stay are crossed out, and the reason stands over the calendar.",
    'In a search bar, `messages="over"` lets what\'s wrong lie over the page, so the bar has the height of its fields.',
    "On a phone the calendar comes up from the bottom edge.",
    "Without scripts it is the browser's own date field. That one can't refuse closed days, so check them on the server too.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    range: { type: "switch", label: "First and last day", default: false },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    messages: {
      type: "select",
      label: "Messages",
      values: ["below", "over"],
      default: "below",
    },
  },
});
