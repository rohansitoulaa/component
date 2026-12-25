import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Caveat",
  description:
    "Quick pen writing. Letters change with their neighbours, so repeats look less stamped.",
  group: "Handwritten",
  tags: [
    "handwriting",
    "handwritten",
    "script",
    "cursive",
    "pen",
    "note",
    "signature",
    "personal",
  ],
  weights: [400, 500, 600, 700],
  headline: { weight: 700 },
  line: "Back in ten minutes, the key is with Mo",
  sample: {
    headline: "Gone to the market, soup is on the stove",
    text: "Eat while it's hot. The good bread is in the blue tin, and please leave some for your brother this time.",
  },
  whenToUse: [
    "A short note beside a photo, a price or an arrow.",
    "A name under a letter.",
  ],
  whenNotToUse: [
    "Paragraphs, buttons and forms.",
    "Text under 20 pixels. Its letters are small for their size.",
  ],
  pairs: [
    { font: "figtree", as: "both" },
    { font: "lora", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/caveat/OFL.txt",
  added: "2026-12-26",
});
