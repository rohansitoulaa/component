import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Lora",
  description: "Curves like a brush, calm enough for paragraphs.",
  group: "Serif",
  tags: ["serif", "reading", "warm", "blog", "wedding", "food"],
  weights: [400, 500, 600, 700],
  headline: { weight: 600, tracking: "-0.015em" },
  line: "Bread, butter and an hour of quiet",
  sample: {
    headline: "Sunday bread, started on Saturday",
    text: "The dough does its work while you sleep. In the morning it needs a hot oven, a little flour and somebody to keep the children from opening the door.",
  },
  whenToUse: [
    "Food, travel, weddings and personal sites.",
    "Headlines and text in one serif.",
  ],
  whenNotToUse: ["Dense interfaces and tables."],
  pairs: [
    { font: "figtree", as: "text" },
    { font: "archivo", as: "headline" },
    { font: "caveat", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/lora/OFL.txt",
  added: "2026-12-26",
});
