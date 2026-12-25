import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Shop Grid",
  description:
    "A shop you filter by what you're having. Pick soup and the bowls and mugs come up, with a line that says what was found, and what is nearest when nothing fits.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "product grid",
    "product list",
    "shop page",
    "catalogue",
    "filters",
    "price filter",
    "sort products",
    "online store",
    "add to bag",
  ],
  whenToUse: [
    "A shop with up to a hundred or so products, where people know what they need it for but not what it's called.",
  ],
  whenNotToUse: [
    "One product with sizes. Use Product Detail.",
    "Thousands of products. This filters what it is given, so the server should do it there.",
  ],
  notes: [
    "Prices are whole numbers in the smallest unit of the currency, so 2600 is £26.",
    "A product fits when it has one of the chosen chips, not all of them.",
    "To keep the filters in the address, pass filters and write them in onFiltersChange. The usage example does it.",
    "Say why something is sold out and when it's back in soldOut. It takes the place of the button.",
    "The pots in the demo are by Tom Crew, on Unsplash. A real shop shows its own.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    columns: {
      type: "slider",
      label: "In a row",
      min: 3,
      max: 4,
      step: 1,
      default: 4,
    },
    showFilters: { type: "switch", label: "Filters", default: true },
    state: {
      type: "select",
      label: "Products",
      values: ["ready", "loading", "nothing fits", "failed"],
      default: "ready",
    },
  },
});
