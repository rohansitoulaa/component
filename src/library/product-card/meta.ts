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
    "The add label stays on one line. On a 280px card it has room for about 20 characters.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    imageShape: {
      type: "select",
      label: "Picture",
      values: ["square", "wide", "tall"],
      default: "square",
    },
    price: {
      type: "slider",
      label: "Price",
      min: 0,
      max: 200,
      step: 0.5,
      default: 48.5,
    },
    currency: {
      type: "select",
      label: "Currency",
      values: ["USD", "EUR", "GBP", "NPR"],
      default: "USD",
    },
    max: {
      type: "slider",
      label: "Most per order",
      min: 0,
      max: 12,
      step: 1,
      default: 6,
    },
  },
});
