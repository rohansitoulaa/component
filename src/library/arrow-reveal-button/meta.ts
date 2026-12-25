import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Arrow Reveal Button",
  description:
    "A small round arrow badge grows until it fills the pill, while the arrow straightens and moves to the centre.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["arrow", "hover", "pill", "reveal", "call to action", "next"],
  whenToUse: ["The next step on a landing page: start, continue, book."],
  whenNotToUse: [
    "Actions that don't lead anywhere, because the arrow promises a next step.",
    "Small or crowded spaces. The badge needs room.",
  ],
  notes: [
    "The label fades while hovered, so keep it short and clear before that.",
    "A tap plays the fill for about a second, and the click fires at once.",
    "Keyboard focus only straightens the arrow, so the label stays readable.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.2.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    radius: {
      type: "slider",
      label: "Corner radius",
      min: 4,
      max: 24,
      step: 1,
      default: 24,
      unit: "px",
    },
    duration: {
      type: "slider",
      label: "Fill time",
      min: 150,
      max: 1200,
      step: 50,
      default: 400,
      unit: "ms",
    },
    angle: {
      type: "slider",
      label: "Arrow at rest",
      min: 0,
      max: 90,
      step: 5,
      default: 45,
      unit: "°",
    },
  },
});
