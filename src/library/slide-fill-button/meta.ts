import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Slide Fill Button",
  description:
    "Water rises through the button on hover with a wave running along the top, and the label changes colour where it passes.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "fill",
    "water",
    "wave",
    "liquid",
    "fluid",
    "rise",
    "pour",
    "hover",
    "sweep",
    "level",
  ],
  whenToUse: [
    "A main or second action that should answer clearly to hover.",
    "Several in a row are fine, because nothing moves until you point at one.",
  ],
  whenNotToUse: [
    "Actions people trigger many times a minute, where the wave would get in the way.",
  ],
  notes: [
    "Nothing runs once the button is full or empty.",
    "A tap fills it for a moment. Reduced motion swaps the colours without the wave.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.2",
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
      label: "Rise time",
      min: 300,
      max: 2500,
      step: 100,
      default: 900,
      unit: "ms",
    },
    waveHeight: {
      type: "slider",
      label: "Wave height",
      min: 0,
      max: 18,
      step: 1,
      default: 9,
      unit: "px",
    },
  },
});
