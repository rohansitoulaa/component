import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Instrument Serif",
  description: "Narrow and elegant, in one weight, for large headlines only.",
  group: "Serif",
  tags: [
    "serif",
    "narrow",
    "elegant",
    "editorial",
    "portfolio",
    "hotel",
    "headlines",
  ],
  weights: [400],
  separateFiles: true,
  headline: { weight: 400, tracking: "-0.02em" },
  line: "A small hotel above the harbour",
  sample: {
    headline: "Eleven rooms above the harbour",
    text: "The windows open onto the boats and the breakfast is whatever came in that morning. There is no gym. There are stairs.",
  },
  whenToUse: [
    "Portfolios, hotels and magazines.",
    "Long headlines, because the letters are narrow.",
  ],
  whenNotToUse: [
    "Anything under 24 pixels. The thin lines disappear.",
    "Bold text. It has one weight, and the browser would fake the others.",
  ],
  pairs: [
    { font: "inter", as: "text" },
    { font: "geist", as: "text" },
    { font: "geist-mono", as: "both" },
  ],
  licence:
    "https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt",
  added: "2026-12-26",
});
