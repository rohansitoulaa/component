import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Product Card",
  description:
    "Swipe through pictures of a product, then add it. The add button turns into a quantity stepper.",
  category: "Cards",
  tags: [
    "product",
    "shop",
    "store",
    "ecommerce",
    "cart",
    "basket",
    "swipe",
    "carousel",
    "price",
  ],
  whenToUse: ["Shop grids and menus where people add things without leaving."],
  whenNotToUse: [
    "Products that need a size or colour first. Lead to their own page.",
  ],
  notes: [
    "Pictures swipe on touch, drag with a mouse and move with the arrow keys.",
    "Taking the last one out brings the add button back, and calls onQuantityChange with 0.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
