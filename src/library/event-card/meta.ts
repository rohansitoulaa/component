import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Event Card",
  description:
    "A ticket with a perforated edge. Book a seat and the stub tears off, with the seat on it.",
  category: "Cards",
  tags: [
    "event",
    "ticket",
    "concert",
    "gig",
    "show",
    "festival",
    "workshop",
    "stub",
    "perforated",
    "admission",
  ],
  whenToUse: ["Concerts, talks, classes and anything with a date and a seat."],
  whenNotToUse: ["Choosing between many times. Use the Booking Card."],
  notes: [
    "Return a promise from onBookedChange and the stub waits for it. A failed one leaves the stub attached and shows errorLabel.",
    "Write starts as the clock on the venue's wall. It is never moved to the reader's time zone.",
    "The stub sits below the ticket, and beside it from 34rem wide. 16px stays free there for the torn stub.",
    "Labels stay on one line. Beside the ticket a button has room for about 14 characters.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    price: {
      type: "slider",
      label: "Price",
      min: 0,
      max: 250,
      step: 1,
      default: 28,
    },
    currency: {
      type: "select",
      label: "Currency",
      values: ["USD", "EUR", "GBP", "NPR"],
      default: "USD",
    },
    soldOut: { type: "switch", label: "Sold out", default: false },
  },
});
