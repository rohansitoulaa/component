import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "IBM Plex Mono",
  description: "Typewriter serifs on a strict grid.",
  group: "Code and numbers",
  tags: ["mono", "monospace", "code", "typewriter", "receipt", "reports"],
  weights: [100, 200, 300, 400, 500, 600, 700],
  separateFiles: true,
  headline: { weight: 500, tracking: "-0.02em" },
  line: "Invoice 2041, paid 14 March",
  sample: {
    headline: "Paid in full, 14 March",
    text: "Invoice 2041. Two days on site, one skip, 38 metres of copper pipe. The guarantee runs until the same day in ten years.",
  },
  whenToUse: [
    "Invoices, receipts and technical reports.",
    "Short text that should look typed.",
  ],
  whenNotToUse: ["Many weights on one page. Each weight is a file of its own."],
  pairs: [
    { font: "public-sans", as: "both" },
    { font: "literata", as: "headline" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt",
  added: "2026-12-26",
});
