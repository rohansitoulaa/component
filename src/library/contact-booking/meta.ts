import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Booking Section",
  description:
    "Nights first, then the rooms that are free, then a name. Every day can carry a small note, here the low tide.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "booking",
    "reservation",
    "calendar",
    "date range",
    "availability",
    "hotel",
    "rooms",
    "contact",
  ],
  whenToUse: [
    "A few rooms, boats or cabins that are let by the night.",
    "When something about the day matters: tides, markets, last trains.",
  ],
  whenNotToUse: [
    "One visit at one time. Use Booking Card.",
    "Hundreds of rooms. People need filters and a page of results.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts, with two date fields.",
    "Days are written as YYYY-MM-DD, and today is a prop, so the server and the browser agree.",
    'Return "taken" from onRequest when somebody was faster. The room closes for those nights and everything typed stays.',
    "Return { today } from onRequest when the day of arrival ended while the page was open. The calendar moves on and says that day is over.",
    "A full night can still be the day someone leaves. Such a day opens up once the arrival is picked.",
    "With cleaning, a visitor tax or any other fee that nobody can refuse, give it getTotal. Without it the total is only the nights.",
    "Set from on a room whose price depends on the season, and the total says so too.",
    'A first choice such as "Any room" is an entry in rooms with upTo, its highest price. It shows both prices and no total. Give "Two rooms" a fewest, and it comes up once there are too many guests for one.',
    "Set onlyDefaultRoom when somebody comes from the page of a room. The others are behind Change room.",
    "Check the dates, the room and the price again on the server.",
    "Set trap for a hidden field against bots. When it has something in it, send nothing and answer as if it failed, because a browser can fill it in too.",
    "The business, rooms and prices are made up.",
  ],
  version: "1.6.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    showTides: { type: "switch", label: "Low tides", default: true },
    minNights: {
      type: "slider",
      label: "Fewest nights",
      min: 1,
      max: 3,
      step: 1,
      default: 1,
    },
    weekStart: {
      type: "select",
      label: "Week starts",
      values: ["monday", "sunday"],
      default: "monday",
    },
    answer: {
      type: "select",
      label: "Asking",
      values: ["works", "just taken", "fails"],
      default: "works",
    },
  },
});
