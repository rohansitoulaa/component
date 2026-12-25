import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Squish Switch",
  description:
    "A soft thumb that stretches as it speeds up and squashes against the end of the track.",
  category: "Buttons",
  subCategory: "Switch",
  tags: ["switch", "toggle", "spring", "playful", "setting"],
  whenToUse: ["A few settings in a playful product."],
  whenNotToUse: [
    "Long settings lists, where the bounce gets tiring. Use Switch.",
  ],
  notes: [
    "Give it a label: a label element pointing at its id, or aria-label.",
    "With a name set it works in a form like a checkbox, reset included.",
  ],
  version: "1.0.4",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    squish: {
      type: "slider",
      label: "Softness",
      min: 0,
      max: 1,
      step: 0.05,
      default: 0.6,
    },
    stiffness: {
      type: "slider",
      label: "Stiffness",
      min: 100,
      max: 900,
      step: 20,
      default: 420,
    },
    damping: {
      type: "slider",
      label: "Damping",
      min: 28,
      max: 60,
      step: 1,
      default: 29,
    },
  },
});
