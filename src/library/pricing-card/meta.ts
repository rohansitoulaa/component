import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Pricing Card",
  description:
    "A plan with its features and a price whose digits roll between monthly and yearly. One version is highlighted.",
  category: "Cards",
  tags: [
    "price",
    "plan",
    "subscription",
    "tier",
    "billing",
    "monthly",
    "yearly",
    "annual",
    "saas",
    "rolling number",
  ],
  whenToUse: ["Comparing two to four plans side by side."],
  whenNotToUse: ["A single product with a quantity. Use the Product Card."],
  notes: [
    "The switch between monthly and yearly is yours, because one switch usually drives several cards. Pass its value as billing.",
    "Both prices are per period, so give the yearly plan's price per month and put the total in billingNote.",
    "Highlight one plan only.",
    "The button's label stays on one line. On a 280px card it has room for about 20 characters.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    highlighted: { type: "switch", label: "Highlighted", default: true },
  },
});
