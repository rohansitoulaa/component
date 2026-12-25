import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Playfair Display",
  description:
    "Thick and thin strokes with a strong contrast, in the manner of the eighteenth century.",
  group: "Serif",
  tags: [
    "serif",
    "elegant",
    "fashion",
    "editorial",
    "magazine",
    "luxury",
    "headlines",
  ],
  weights: [400, 500, 600, 700, 800, 900],
  headline: { weight: 600, tracking: "-0.02em" },
  line: "The autumn coat, in three wools",
  sample: {
    headline: "A coat cut for the first cold week",
    text: "Three wools, one pattern and a pocket deep enough for a paperback. The lining is the colour you only see when the wind gets under it.",
  },
  whenToUse: [
    "Fashion, beauty and magazine covers.",
    "Headlines from 28 pixels up.",
  ],
  whenNotToUse: [
    "Small text. The thin strokes break up.",
    "A site that should look plain or technical.",
  ],
  pairs: [
    { font: "public-sans", as: "text" },
    { font: "lora", as: "text" },
  ],
  licence:
    "https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt",
  added: "2026-12-26",
});
