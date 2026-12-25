import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Geist",
  description: "Straight sides and round corners, drawn for developer tools.",
  group: "Plain",
  tags: ["sans", "interface", "developer", "software", "technical", "app"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 600, tracking: "-0.035em" },
  line: "Deployed to production in 41 seconds",
  sample: {
    headline: "Ship it before the coffee is cold",
    text: "Push to the main branch and the new version is live a minute later. If something breaks, one click brings the old one back.",
  },
  whenToUse: [
    "Software and developer products.",
    "Interfaces that also show code, together with Geist Mono.",
  ],
  whenNotToUse: [
    "Long articles. Its even letters tire the eye over many pages.",
  ],
  pairs: [
    { font: "geist-mono", as: "both" },
    { font: "instrument-serif", as: "headline" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/geist/OFL.txt",
  added: "2026-12-26",
});
