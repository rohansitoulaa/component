import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Syne",
  description:
    "Gets wider as it gets heavier, so the boldest weight looks like another font.",
  group: "Headlines",
  tags: [
    "sans",
    "wide",
    "art",
    "gallery",
    "fashion",
    "creative",
    "experimental",
  ],
  weights: [400, 500, 600, 700, 800],
  headline: { weight: 800, tracking: "-0.02em" },
  line: "Night opening at the gallery",
  sample: {
    headline: "Nine rooms, no arrows",
    text: "Start with the noise in the cellar or the quiet on the roof. Nobody tells you the order, and the bar is in room six.",
  },
  whenToUse: [
    "Galleries, music, fashion and festivals.",
    "A few very large words at weight 800.",
  ],
  whenNotToUse: [
    "Long headlines on a phone. The heavy weight needs a lot of room.",
    "Dashboards and forms.",
  ],
  pairs: [
    { font: "inter", as: "text" },
    { font: "literata", as: "text" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/syne/OFL.txt",
  added: "2026-12-26",
});
