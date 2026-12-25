import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Count Up",
  description:
    "A number runs up fast, slows as it gets near and lands on its final value.",
  category: "Text",
  tags: [
    "count up",
    "number",
    "counter",
    "ticker",
    "statistic",
    "total",
    "milestone",
  ],
  whenToUse: [
    "One number worth a second look, such as a total, a distance or a milestone.",
  ],
  whenNotToUse: [
    "Numbers that change every second. They would never land.",
    "A number with a title, a change and a graph. Use Stat Card.",
  ],
  notes: [
    "It starts when it comes into view. A new value counts on from the number on screen.",
    "The final width is held from the start. When a number gets shorter, the width is let go once, at the end.",
    "While it runs, the number follows the text alignment around it. Add text-center where it stands centred.",
    "Screen readers, search engines and copying get the final number, once.",
    "Use format for a currency or a percentage. It puts the sign where the language wants it.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    value: {
      type: "slider",
      label: "Value",
      min: -2000,
      max: 50000,
      step: 10,
      default: 12480,
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 4000,
      step: 100,
      default: 1600,
      unit: "ms",
    },
    decimals: {
      type: "slider",
      label: "Decimals",
      min: 0,
      max: 3,
      step: 1,
      default: 0,
    },
    locale: {
      type: "select",
      label: "Written for",
      values: ["en", "de", "en-IN", "ar-EG"],
      default: "en",
    },
  },
});
