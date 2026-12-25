import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Funnel Display",
  description:
    "Clean letters with sudden slants and cuts, as if they were moving.",
  group: "Headlines",
  tags: ["sans", "modern", "data", "marketing", "motion"],
  weights: [300, 400, 500, 600, 700, 800],
  headline: { weight: 700, tracking: "-0.03em" },
  line: "From click to doorstep in two days",
  sample: {
    headline: "Watch the parcel, not the clock",
    text: "A driver scans it, the map moves and the customer gets one message instead of five. The phone at the front desk stays quiet.",
  },
  whenToUse: [
    "Marketing pages for software, logistics and data.",
    "Headlines from 24 pixels up.",
  ],
  whenNotToUse: ["Paragraphs. Use a plain font under it."],
  pairs: [
    { font: "public-sans", as: "text" },
    { font: "geist", as: "text" },
  ],
  licence:
    "https://github.com/google/fonts/blob/main/ofl/funneldisplay/OFL.txt",
  added: "2026-12-26",
});
