import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tilt Button",
  description:
    "Tips in perspective toward the pointer with a soft light on its surface, and snaps flat when pressed.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["tilt", "3d", "hover", "pointer", "spring", "mouse", "perspective"],
  whenToUse: [
    "A hero or product card with one button that should feel like an object.",
  ],
  whenNotToUse: ["Lists, forms and toolbars, where buttons should hold still."],
  notes: [
    "Touch screens and reduced motion get a flat button.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.3",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    maxTilt: {
      type: "slider",
      label: "Tilt",
      min: 0,
      max: 40,
      step: 1,
      default: 18,
      unit: "°",
    },
    perspective: {
      type: "slider",
      label: "Perspective",
      min: 200,
      max: 1200,
      step: 50,
      default: 500,
      unit: "px",
    },
    hoverScale: {
      type: "slider",
      label: "Hover size",
      min: 1,
      max: 1.2,
      step: 0.01,
      default: 1.04,
    },
    glare: {
      type: "switch",
      label: "Light",
      default: true,
    },
  },
});
