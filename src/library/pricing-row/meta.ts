import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Pricing Row",
  description:
    "Pricing as a sentence you finish. Say how many you have, and the price and the plan that fits come forward.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "pricing",
    "pricing table",
    "plans",
    "price calculator",
    "per seat",
    "monthly yearly toggle",
    "subscription",
    "software",
  ],
  whenToUse: [
    "The price depends on one number: places, seats, rooms, vans.",
    "Two to four plans that follow on from each other.",
  ],
  whenNotToUse: [
    "Plans that differ in what they can do, not in how many. Compare them in a full table.",
    "One plan. Use Pricing Card.",
  ],
  notes: [
    "Prices are for a month. A year costs as many months as yearlyMonths says.",
    "This only shows the price. Work it out again on the server where the order is made.",
    "Every word is a prop. Those with a number in them are functions.",
    "The business and prices are made up.",
  ],
  version: "1.0.2",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    places: {
      type: "slider",
      label: "Places",
      min: 1,
      max: 50,
      step: 1,
      default: 3,
    },
    billing: {
      type: "select",
      label: "Paid",
      values: ["monthly", "yearly"],
      default: "monthly",
    },
    showTable: { type: "switch", label: "All plans", default: true },
  },
});
