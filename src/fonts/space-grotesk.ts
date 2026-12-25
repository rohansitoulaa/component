import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Space Grotesk",
  description:
    "The wide, slightly odd letters of Space Mono, spaced for normal text.",
  group: "Headlines",
  tags: ["sans", "grotesque", "technical", "science", "startup", "geometric"],
  weights: [300, 400, 500, 600, 700],
  headline: { weight: 700, tracking: "-0.04em" },
  line: "Mapping the seafloor, one ping at a time",
  sample: {
    headline: "The seafloor, mapped by a yellow robot",
    text: "It dives for eleven hours, listens to its own echo and comes up with a map. Then it does the next square kilometre.",
  },
  whenToUse: [
    "Science, hardware and technology.",
    "Short headlines and large numbers.",
  ],
  whenNotToUse: ["Text under 14 pixels, where the odd shapes get in the way."],
  pairs: [
    { font: "inter", as: "text" },
    { font: "space-mono", as: "both" },
    { font: "literata", as: "text" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt",
  added: "2026-12-26",
});
