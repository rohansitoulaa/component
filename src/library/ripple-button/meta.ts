import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Ripple Button",
  description: "A press sends a ripple out from the exact spot it landed on.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "ripple",
    "press",
    "click",
    "tap",
    "touch",
    "feedback",
    "material",
    "wave",
    "everyday",
  ],
  whenToUse: [
    "Everyday buttons in an app, above all on touch screens, where a press needs an answer.",
    "Several at once. It only moves when pressed.",
  ],
  whenNotToUse: [
    "Next to buttons without it, which would feel broken by comparison.",
  ],
  notes: [
    "From the keyboard, the ripple starts in the middle.",
    "The ripple darkens or lightens away from the label, so the label stays readable. Reduced motion shows a short flash instead.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    variant: {
      type: "select",
      label: "Look",
      values: ["primary", "secondary", "outline"],
      default: "primary",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 1600,
      step: 50,
      default: 700,
      unit: "ms",
    },
  },
});
