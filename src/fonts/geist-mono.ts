import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Geist Mono",
  description: "Every character is equally wide, in the shapes of Geist.",
  group: "Code and numbers",
  tags: ["mono", "monospace", "code", "numbers", "terminal", "developer"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 500, tracking: "-0.03em" },
  line: "git push origin main",
  sample: {
    headline: "Build 4,218 passed",
    text: "Compiled in 12.4 s. 331 tests, 0 failed. The preview is ready, and the old version stays up until you switch.",
  },
  whenToUse: [
    "Code, order numbers and small labels beside Geist.",
    "Prices and times that sit under each other in a column.",
  ],
  whenNotToUse: ["Paragraphs. Equal widths make long text slow to read."],
  pairs: [
    { font: "geist", as: "both" },
    { font: "instrument-serif", as: "headline" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/geistmono/OFL.txt",
  added: "2026-12-26",
});
