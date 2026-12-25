import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Magnetic Button",
  description:
    "Leans toward the pointer as it comes near while the label drifts the other way, and a second colour sweeps across on hover.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "magnetic",
    "hover",
    "pointer",
    "spring",
    "call to action",
    "magnet",
    "mouse",
    "cursor",
    "follow",
    "attention",
    "stand out",
  ],
  whenToUse: [
    "The one main action on a landing page or hero.",
    "A page with room around the button, so the pull can be seen.",
  ],
  whenNotToUse: [
    "Several buttons in a row, because they would all lean at once.",
    "Forms, tables and toolbars, where buttons should hold still.",
  ],
  notes: [
    "The clickable area never moves, so the button can't slip away from the pointer.",
    "Touch screens and reduced motion get the colour change without the pull.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    strength: {
      type: "slider",
      label: "Strength",
      min: 0,
      max: 1,
      step: 0.05,
      default: 0.35,
    },
    reach: {
      type: "slider",
      label: "Reach",
      min: 0,
      max: 200,
      step: 10,
      default: 80,
      unit: "px",
    },
    labelDrift: {
      type: "slider",
      label: "Label drift",
      min: 0,
      max: 1,
      step: 0.05,
      default: 0.3,
    },
    stiffness: {
      type: "slider",
      label: "Stiffness",
      min: 40,
      max: 400,
      step: 20,
      default: 180,
    },
  },
});
