import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Archivo",
  description:
    "Sturdy newspaper letters that hold together at the heaviest weights.",
  group: "Plain",
  tags: ["sans", "grotesque", "bold", "sport", "news", "construction"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 800, tracking: "-0.03em" },
  line: "Roofs stripped, sheeted and dry by Friday",
  sample: {
    headline: "They won it in the last minute",
    text: "Two goals down at half time, and nobody left the stands. The equaliser came from a corner that should have been a throw-in.",
  },
  whenToUse: [
    "Sport, news, building and other trades.",
    "Heavy headlines with the text under them in the same font.",
  ],
  whenNotToUse: ["Delicate brands such as jewellery or skin care."],
  pairs: [
    { font: "lora", as: "text" },
    { font: "space-mono", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/archivo/OFL.txt",
  added: "2026-12-26",
});
