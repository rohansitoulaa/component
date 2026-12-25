import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Liquid Carve Button",
  description:
    "A round hole follows the pointer across the button, stretching into a drop on the way and showing the label in reverse.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "liquid",
    "carve",
    "cutout",
    "hole",
    "drop",
    "droplet",
    "blob",
    "fluid",
    "pointer",
    "invert",
    "mask",
    "lens",
  ],
  whenToUse: [
    "A portfolio, gallery or shop with a simple, graphic look.",
    "Wide buttons, which give the drop room to run.",
  ],
  whenNotToUse: [
    "Buttons narrower than about three times the hole.",
    "On top of pictures, because the hole shows what is behind.",
  ],
  notes: [
    "The hole is really open. It shows the page, and the label inside it uses the page's text colour.",
    "A tap opens it for a moment, and keyboard focus sends it across once. Reduced motion keeps the button solid.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    fill: {
      type: "select",
      label: "Fill",
      values: ["primary", "foreground", "destructive"],
      default: "primary",
    },
    size: {
      type: "slider",
      label: "Hole",
      min: 20,
      max: 60,
      step: 2,
      default: 38,
      unit: "px",
    },
    stiffness: {
      type: "slider",
      label: "Stiffness",
      min: 60,
      max: 400,
      step: 10,
      default: 170,
    },
    stretch: {
      type: "slider",
      label: "Stretch",
      min: 0,
      max: 1,
      step: 0.1,
      default: 1,
    },
  },
});
