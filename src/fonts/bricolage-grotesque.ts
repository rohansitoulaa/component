import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Bricolage Grotesque",
  description:
    "Pinched joints and odd angles that show in large type and settle down in small text. Magpie uses it.",
  group: "Headlines",
  tags: ["sans", "grotesque", "character", "quirky", "studio", "magpie"],
  weights: [200, 300, 400, 500, 600, 700, 800],
  opticalSize: [12, 96],
  headline: { weight: 800, tracking: "-0.03em" },
  line: "We print posters on Tuesdays",
  sample: {
    headline: "Loud posters from a small room",
    text: "Two presses, one long table and ink under every nail. Bring a drawing on Monday and carry forty copies home on Wednesday.",
  },
  whenToUse: [
    "Studios, food, events and shops with a voice of their own.",
    "One font for the whole site: its small text is quiet enough.",
  ],
  whenNotToUse: ["Next to another font with strong details. They compete."],
  pairs: [
    { font: "figtree", as: "text" },
    { font: "inter", as: "text" },
    { font: "space-mono", as: "both" },
  ],
  licence:
    "https://github.com/google/fonts/blob/main/ofl/bricolagegrotesque/OFL.txt",
  added: "2026-12-26",
});
