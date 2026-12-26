import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Stay Cost",
  description:
    "What a stay costs, line by line: the nights, the cleaning, the tax, and all of it as one number.",
  category: "Sections",
  subCategory: "Booking",
  tags: [
    "price breakdown",
    "cost of a stay",
    "cleaning fee",
    "visitor tax",
    "nights",
    "holiday home",
    "deposit",
    "quote",
  ],
  whenToUse: [
    "On the page of a holiday home, beside its facts.",
    "Wherever a price has parts nobody can refuse.",
  ],
  whenNotToUse: [
    "Things in a shop. Use Order Summary.",
    "A list of prices to read. Use Price List.",
  ],
  notes: [
    "It never adds up. Lines and total are shown as given, and in development it warns when they differ.",
    "Money is in whole numbers of the smallest unit: 54300 is €543.",
    "With a `problem` there are no lines and no sum, only the reason and nights that work.",
    "`className` can make it stick beside a long page: `lg:sticky lg:top-8`.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    state: {
      type: "select",
      label: "State",
      values: ["these nights", "an example", "can’t be had"],
      default: "these nights",
    },
    deposit: { type: "switch", label: "Deposit", default: false },
  },
});
