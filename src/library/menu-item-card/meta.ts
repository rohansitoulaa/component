import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Menu Item Card",
  description:
    "A dish with its photo and price. The round button opens its options, such as spice and extras, and the total follows the choices.",
  category: "Cards",
  tags: [
    "food",
    "dish",
    "restaurant",
    "menu",
    "cafe",
    "takeaway",
    "delivery",
    "extras",
    "toppings",
    "order food",
  ],
  whenToUse: ["Restaurant and takeaway menus people order from."],
  whenNotToUse: ["Shop products with several pictures. Use the Product Card."],
  notes: [
    "A dish without options is added by the round button right away.",
    "onAdd gets the picks and the price of one dish with them.",
    "Every choice is a real radio button or checkbox, so the arrow keys and Space work.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    photoSide: {
      type: "select",
      label: "Photo",
      values: ["start", "end"],
      default: "end",
    },
    price: {
      type: "slider",
      label: "Price",
      min: 1,
      max: 60,
      step: 0.5,
      default: 14.5,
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
