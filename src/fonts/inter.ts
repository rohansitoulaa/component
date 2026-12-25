import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Inter",
  description: "Tall lowercase letters, clear at 12 pixels.",
  group: "Plain",
  tags: ["sans", "interface", "dashboard", "app", "neutral", "tables"],
  weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  opticalSize: [14, 32],
  headline: { weight: 700, tracking: "-0.025em" },
  line: "3 invoices are due on Friday",
  sample: {
    headline: "Everything due this week",
    text: "Three invoices, one contract and a call with the accountant. Tick them off here and the list goes quiet until Monday.",
  },
  whenToUse: [
    "Dashboards, forms and tables, where most of the text is small.",
    "A site that should look calm beside strong photos.",
  ],
  whenNotToUse: [
    "A brand that has to be recognised by its letters. Inter is on very many sites.",
  ],
  pairs: [
    { font: "fraunces", as: "headline" },
    { font: "instrument-serif", as: "headline" },
    { font: "jetbrains-mono", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt",
  added: "2026-12-26",
});
