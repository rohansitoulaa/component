import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Price List",
  description:
    "What it costs, as a list you can read down. Every job has its price at the same edge and how long it takes.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "price list",
    "services and prices",
    "rates",
    "service menu",
    "restaurant menu",
    "price menu",
    "trades",
    "barber",
    "cleaner",
  ],
  whenToUse: [
    "Anyone who sells work by the job: roofers, cleaners, vets, barbers.",
    "Many prices that people compare or look up.",
  ],
  whenNotToUse: [
    "Plans that are paid every month. Use Pricing Row.",
    "One product with one price. Use Pricing Card.",
  ],
  notes: [
    "Prices are numbers, written with `currency` and `locale`.",
    "A row with an `href` is one link. A row without one doesn't react to a mouse.",
    "The business and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    showText: { type: "switch", label: "What it is", default: true },
    showTime: { type: "switch", label: "How long it takes", default: true },
    rowLines: { type: "switch", label: "Lines", default: true },
  },
});
