import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Slide Text Button",
  description:
    "The label rolls out of sight and a second one rolls into its place on hover.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["text", "hover", "roll", "label", "call to action"],
  whenToUse: [
    "Marketing pages and headers that want a small, quiet hover effect.",
    "Showing a short second message, such as a price, behind the label.",
  ],
  whenNotToUse: [
    "A second message people must see. Touch screens show it only for a moment after a tap.",
  ],
  notes: [
    "Screen readers hear only the first label.",
    "A tap shows the second label for about a second, and the click fires at once.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    direction: {
      type: "select",
      label: "Direction",
      values: ["up", "down"],
      default: "up",
    },
    duration: {
      type: "slider",
      label: "Swap time",
      min: 100,
      max: 1200,
      step: 50,
      default: 200,
      unit: "ms",
    },
  },
});
