import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Cart Drawer",
  description:
    "The shopping bag, sliding in over the page. Something taken out keeps its row for six seconds, with a button to put it back.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "shopping bag",
    "shopping cart",
    "basket",
    "mini cart",
    "side panel",
    "bottom sheet",
    "free delivery",
    "undo remove",
    "online store",
  ],
  whenToUse: [
    "A shop where people keep looking after they have put something in the bag.",
  ],
  whenNotToUse: [
    "The last look before paying. Give that a page of its own.",
    "A shop that sells one thing. Send people straight to pay.",
  ],
  notes: [
    "Prices are whole numbers in the smallest unit of the currency, so 2600 is £26.",
    "The page keeps the bag and opens the drawer. onRemove is only called when it's final: after the time to put it back, on closing, on leaving the page and before onCheckout.",
    "Give each item max to say how many you have, and was when its price changed since it was put in.",
    "suggest takes a few small things with their prices. The cheapest that reaches free delivery is named.",
    "On a phone it comes from the bottom and a finger can pull it down again. From 768 up it comes from the side.",
    "The pots in the demo are by Tom Crew, on Unsplash. A real shop shows its own.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    side: {
      type: "select",
      label: "Side",
      values: ["right", "left"],
      default: "right",
    },
    items: {
      type: "slider",
      label: "Rows",
      min: 0,
      max: 5,
      step: 1,
      default: 2,
    },
    freeFrom: {
      type: "slider",
      label: "Free from, in pounds",
      min: 0,
      max: 200,
      step: 5,
      default: 75,
    },
  },
});
