import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Week Calendar",
  description:
    "Who is where this week, and what is still free. A week on a wide screen, three days on a tablet, one day on a phone.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "week calendar",
    "calendar",
    "week view",
    "schedule",
    "appointments",
    "bookings",
    "agenda",
    "day view",
    "staff calendar",
    "timetable",
  ],
  whenToUse: [
    "A business that goes to people or is visited: sweeps, hairdressers, a practice.",
  ],
  whenNotToUse: [
    "Choosing a date. Use Date Picker.",
    "A customer who books a time. Use Contact Booking.",
    "A whole month at once, or moving visits by dragging them.",
  ],
  notes: [
    "Every time is the business's own, as plain text: 2027-10-07T09:00. A browser in another country shows the same nine o'clock.",
    "now is what the clock says at the business. The example in the code works it out from a time zone and keeps it going.",
    "Two at the same time stand side by side, three where there is room. The rest is one button that lists them.",
    "The hours drawn are the opening hours, and at most one more on each side. A visit at two in the morning stands over its day, a late one under it, with its time and name.",
    "Someone who isn't sure yet or called off is said in words. People have no colours, so choose one with people.",
    "Give error the reason when the week can't be loaded, and leave the bookings you had. An empty day then isn't called free.",
    "A visit is opened here and not dragged. Moving it is a form, because the customer has to hear of it.",
    "It is complete in the server's HTML. Without scripts a phone shows all seven days under each other.",
    "The sweeps and their customers are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    people: { type: "switch", label: "Choose a person", default: false },
    add: { type: "switch", label: "Add a booking", default: false },
    busy: { type: "switch", label: "A busy Tuesday", default: false },
    fails: { type: "switch", label: "It didn't load", default: false },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
