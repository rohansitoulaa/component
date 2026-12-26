import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Stay Card",
  description:
    "A hotel room or holiday home filled with its own photos. Swipe through them, check the price and save it.",
  category: "Cards",
  tags: [
    "hotel",
    "room",
    "holiday home",
    "vacation rental",
    "cabin",
    "travel",
    "accommodation",
    "price per night",
    "wishlist",
    "photo swipe",
  ],
  whenToUse: [
    "Search results and picks for hotels, guesthouses and holiday rentals.",
  ],
  whenNotToUse: ["Homes for sale or a yearly rent. Use the Property Card."],
  notes: [
    "Photos swipe on touch, drag with a mouse and move with the arrow keys or the arrow buttons.",
    "The text sits on a plate over the lower part of each photo, so keep the subject in the upper half.",
    "Once nights are picked, give it the total. Work it out where the fees are known, with cleaning, tax and everything else that nobody can refuse. A price that grows on the next page loses people, and in many places it isn't allowed.",
    "The card grows when the text needs more room than its shape gives.",
  ],
  version: "2.0.0",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    shape: {
      type: "select",
      label: "Shape",
      values: ["tall", "square", "wide"],
      default: "tall",
    },
    price: {
      type: "slider",
      label: "Price a night",
      min: 20,
      max: 900,
      step: 1,
      default: 164,
    },
    hasNights: { type: "switch", label: "Nights are picked", default: true },
    nights: {
      type: "slider",
      label: "Nights",
      min: 1,
      max: 14,
      step: 1,
      default: 3,
    },
    currency: {
      type: "select",
      label: "Currency",
      values: ["USD", "EUR", "GBP", "NPR"],
      default: "USD",
    },
  },
});
