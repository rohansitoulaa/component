import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Product Detail",
  description:
    "One product with its sizes, drawn from the side beside a tin of soup. The drawing is to scale and grows with the size you pick.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "product page",
    "single product",
    "size picker",
    "size guide",
    "add to bag",
    "back in stock email",
    "online store",
  ],
  whenToUse: [
    "The page of a thing you sell in a few sizes, when people can't tell from a photo how big it is.",
  ],
  whenNotToUse: [
    "Several products at once. Use Shop Grid.",
    "Clothes. A side view says nothing about how they fit, so leave the drawing out.",
  ],
  notes: [
    "Another title is another product, and what was picked starts over. Pass inBag from your cart, so what is taken out can be added again.",
    "Give it an action, a URL that takes a POST, and asking to be told also works without scripts.",
    "Prices are whole numbers in the smallest unit of the currency, so 2600 is £26.",
    "When the sizes differ in price none is picked at first, so nobody pays for one they didn't choose.",
    "The drawing is one path of the side view with its middle at x 0, standing on y 0. Give each size its real width in across and the scale follows.",
    "Pass another thing to beside when a tin of soup means nothing to your buyers.",
    "On a phone a bar with the price and the button shows whenever the real button is off the screen.",
    "The pots in the demo are by Tom Crew, on Unsplash. A real shop shows its own.",
    "The business, people and prices are made up.",
  ],
  version: "1.1.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    size: {
      type: "select",
      label: "Size picked",
      values: ["none", "14 cm", "17 cm"],
      default: "none",
    },
    soldOut: {
      type: "select",
      label: "Sold out",
      values: ["none", "17 cm", "both"],
      default: "none",
    },
    drawing: { type: "switch", label: "Drawing", default: true },
  },
});
