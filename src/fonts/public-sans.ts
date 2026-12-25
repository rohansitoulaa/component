import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Public Sans",
  description:
    "Strong and neutral, made for the websites of the United States government.",
  group: "Plain",
  tags: [
    "sans",
    "neutral",
    "public service",
    "government",
    "forms",
    "accessible",
  ],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 700, tracking: "-0.02em" },
  line: "Renew your parking permit",
  sample: {
    headline: "Apply for a permit in ten minutes",
    text: "You need your licence plate and proof of address. We answer within five working days, and you can park while you wait.",
  },
  whenToUse: [
    "Public services, schools and long forms.",
    "Text that should be read without noticing the font.",
  ],
  whenNotToUse: ["A playful brand. It has no quirks on purpose."],
  pairs: [
    { font: "literata", as: "headline" },
    { font: "ibm-plex-mono", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/publicsans/OFL.txt",
  added: "2026-12-26",
});
