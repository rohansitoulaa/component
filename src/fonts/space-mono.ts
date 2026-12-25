import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Space Mono",
  description:
    "Round, wide and a little odd. More a poster font than a coding font.",
  group: "Code and numbers",
  tags: ["mono", "monospace", "retro", "space", "science", "poster", "numbers"],
  weights: [400, 700],
  separateFiles: true,
  headline: { weight: 700, tracking: "-0.05em" },
  line: "Launch window 04:12 to 04:39",
  sample: {
    headline: "T minus 27 minutes",
    text: "The wind dropped at three and nobody has said a word since. If the light on the left turns green, we go.",
  },
  whenToUse: [
    "Large numbers, dates and captions with character.",
    "Science, music and event pages.",
  ],
  whenNotToUse: [
    "Long code. The letters are wide and there are only two weights.",
  ],
  pairs: [
    { font: "space-grotesk", as: "both" },
    { font: "archivo", as: "headline" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/spacemono/OFL.txt",
  added: "2026-12-26",
});
