import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Time Picker",
  description:
    "Asks for a time in steps, between opening and closing. People type it or pick it from a list, on the clock they are used to.",
  category: "Inputs",
  tags: [
    "time",
    "time picker",
    "clock",
    "hour",
    "opening hours",
    "am pm",
    "24 hours",
    "form",
  ],
  whenToUse: [
    "A time in a form, such as a table, a collection or a call.",
    "Times in even steps, where some may be taken.",
  ],
  whenNotToUse: [
    "A day. Use Date Picker, next to this one when you need both.",
    "Three or four fixed times. Use Choice Chips.",
  ],
  notes: [
    "The value is always on a 24-hour clock, such as 19:30. What people see follows their language.",
    "930, 9.30 and 9:30 pm are all read. Without AM or PM it takes the one inside your opening hours.",
    "A last time before the first one is after midnight, so 18:00 to 02:00 works.",
    "Without scripts it is the browser's own time field. That one can't refuse taken times, so check them on the server too.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    hour12: { type: "switch", label: "AM and PM", default: false },
    step: {
      type: "slider",
      label: "Minutes apart",
      min: 15,
      max: 60,
      step: 15,
      default: 30,
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
