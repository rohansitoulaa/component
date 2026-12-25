import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Itim",
  description: "Neat, round marker writing in Latin and Thai.",
  group: "Handwritten",
  tags: [
    "handwriting",
    "handwritten",
    "marker",
    "rounded",
    "children",
    "menu",
    "thai",
  ],
  weights: [400],
  separateFiles: true,
  headline: { weight: 400 },
  line: "Mango sticky rice, until it runs out",
  sample: {
    headline: "Today the kitchen makes three things",
    text: "Green curry, fried morning glory and mango with sticky rice. When the board is wiped clean, we are closed.",
  },
  whenToUse: [
    "Menus, children's sites and labels.",
    "A handwritten look that still reads well in a few lines.",
  ],
  whenNotToUse: [
    "Bold text. It has one weight, and the browser would fake the others.",
    "Anything formal.",
  ],
  pairs: [
    { font: "figtree", as: "text" },
    { font: "public-sans", as: "text" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/itim/OFL.txt",
  added: "2026-12-26",
});
