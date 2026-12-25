import { defineFont } from "@/registry/define-font";

export default defineFont({
  title: "Figtree",
  description: "Round, simple letters that stay friendly in a form or a menu.",
  group: "Plain",
  tags: [
    "sans",
    "friendly",
    "rounded",
    "geometric",
    "small business",
    "booking",
  ],
  weights: [300, 400, 500, 600, 700, 800, 900],
  headline: { weight: 700, tracking: "-0.02em" },
  line: "Book a table for two, by the window",
  sample: {
    headline: "Your bike, fixed by Thursday",
    text: "Drop it off before nine on your way to work. We send a photo of what we found and the price before we start.",
  },
  whenToUse: [
    "Shops, clinics and local services that want to sound like a person.",
    "Sites and apps that share one font.",
  ],
  whenNotToUse: ["Law, finance and other places that should look strict."],
  pairs: [
    { font: "bricolage-grotesque", as: "headline" },
    { font: "lora", as: "headline" },
    { font: "caveat", as: "both" },
  ],
  licence: "https://github.com/google/fonts/blob/main/ofl/figtree/OFL.txt",
  added: "2026-12-26",
});
