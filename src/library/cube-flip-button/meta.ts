import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Cube Flip Button",
  description:
    "A solid block that rolls a quarter turn on hover to show a second face with its own label and colour.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["3d", "cube", "flip", "hover", "label"],
  whenToUse: [
    "A call to action with a short second line, such as a price or a deadline.",
  ],
  whenNotToUse: [
    "A second line people must read. Touch screens show it only for a moment after a tap.",
  ],
  notes: [
    "A tap shows the second face for about a second, and the click fires at once.",
    "The depth follows the height, so any height works.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    direction: {
      type: "select",
      label: "Direction",
      values: ["up", "down"],
      default: "up",
    },
    duration: {
      type: "slider",
      label: "Turn time",
      min: 150,
      max: 1500,
      step: 50,
      default: 500,
      unit: "ms",
    },
    perspective: {
      type: "slider",
      label: "Viewing distance",
      min: 100,
      max: 1200,
      step: 20,
      default: 640,
      unit: "px",
    },
  },
});
