import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Fraunces",
  description:
    "A soft, old-fashioned serif with a wobble that grows with its size.",
  group: "Serif",
  tags: ["serif", "soft", "vintage", "warm", "food", "packaging", "headlines"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  opticalSize: [9, 144],
  headline: { weight: 600, tracking: "-0.03em" },
  line: "Plum jam from the north side of the hill",
  sample: {
    headline: "Plums, sugar and one old copper pot",
    text: "We pick for nine days in August and cook every evening until the jars run out. The label has the name of the tree on it.",
  },
  whenToUse: [
    "Food, drink, crafts and anything with a label.",
    "Large headlines, where its curves show.",
  ],
  whenNotToUse: ["Strict or technical brands."],
  pairs: [
    { font: "inter", as: "text" },
    { font: "figtree", as: "text" },
    { font: "public-sans", as: "text" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/fraunces/OFL.txt",
  added: "2026-12-26",
});
