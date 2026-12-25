import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Radial Reveal Button",
  description:
    "Colour spreads from the exact point where the pointer enters, and shrinks away to where it leaves.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["hover", "fill", "pointer", "ripple", "reveal", "mouse", "circle"],
  whenToUse: [
    "Secondary actions on marketing pages that should light up on hover.",
  ],
  whenNotToUse: [
    "Dense screens, where every pass of the pointer would set off a fill.",
  ],
  notes: [
    "A tap spreads the colour from the finger for about a second, and the click fires at once.",
    "Keyboard focus fills it from the centre.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    fill: {
      type: "select",
      label: "Fill",
      values: ["primary", "foreground", "destructive"],
      default: "primary",
    },
    duration: {
      type: "slider",
      label: "Spread time",
      min: 150,
      max: 1500,
      step: 50,
      default: 400,
      unit: "ms",
    },
  },
});
