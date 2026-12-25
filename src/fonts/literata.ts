import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Literata",
  description: "Made for reading whole books on a screen.",
  group: "Serif",
  tags: ["serif", "reading", "book", "article", "blog", "long text"],
  weights: [200, 300, 400, 500, 600, 700, 800, 900],
  opticalSize: [7, 72],
  headline: { weight: 600, tracking: "-0.02em" },
  line: "The ferry left without the letter",
  sample: {
    headline: "The ferry left without the letter",
    text: "Ines ran the last hundred metres with one shoe in her hand. The rope was already off, and the captain, who had known her father, looked at the water instead.",
  },
  whenToUse: [
    "Articles, stories and documentation with long pages.",
    "Reading on a phone at night: the letters stay sturdy on dark.",
  ],
  whenNotToUse: [
    "Buttons, menus and tables. Pair it with a plain font for those.",
  ],
  pairs: [
    { font: "public-sans", as: "headline" },
    { font: "archivo", as: "headline" },
    { font: "inter", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/literata/OFL.txt",
  added: "2026-12-26",
});
