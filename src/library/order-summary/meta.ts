import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Order Summary",
  description:
    "The bill, set like a packing slip. One switch turns it into what the person who gets the present will see: no prices, and your note.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "order summary",
    "packing slip",
    "receipt",
    "gift message",
    "gift note",
    "discount code",
    "promo code",
    "online store",
  ],
  whenToUse: [
    "The last look before paying, or what was in an order after it.",
    "A shop people send presents from.",
  ],
  whenNotToUse: [
    "Where people still change how many they want. That is a cart.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the code field also works without scripts.",
    "Prices are whole numbers in the smallest unit of the currency, so 2600 is £26.",
    "You work out the total and the lines and pass them in, so they are the same as on your server.",
    "onCode returns what's wrong with a code, and the one they may have meant. When it's right, pass new lines, a new total and the code in words.",
    "With editable off it only shows the slip, as after paying.",
    "The switch hides the prices on this page. Leave them out of the printed slip as well.",
    "The business, people and prices are made up.",
  ],
  version: "1.1.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    present: {
      type: "switch",
      label: "Present",
      default: false,
    },
    editable: {
      type: "switch",
      label: "Can be changed",
      default: true,
    },
    items: {
      type: "slider",
      label: "Rows",
      min: 1,
      max: 6,
      step: 1,
      default: 2,
    },
  },
});
