import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Blur Lift Button",
  description:
    "Letters rise and blur away one by one while a second label comes into focus from below, icon last.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "blur",
    "letters",
    "stagger",
    "label swap",
    "hover text",
    "landing page",
    "call to action",
  ],
  whenToUse: [
    "The main action on a landing page, with a second line worth revealing.",
  ],
  whenNotToUse: [
    "Dense screens. The motion is too much next to a table or a form.",
    "Arabic and other joined scripts. Split letters lose their joins.",
  ],
  notes: [
    "The button is as wide as the longer label, so nothing around it moves.",
    "Screen readers hear only the resting label. Don't put anything essential in the hover label.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    variant: {
      type: "select",
      label: "Look",
      values: ["primary", "secondary", "outline"],
      default: "primary",
    },
    stagger: {
      type: "slider",
      label: "Delay per letter",
      min: 0,
      max: 40,
      step: 2,
      default: 10,
      unit: "ms",
    },
    duration: {
      type: "slider",
      label: "Time per letter",
      min: 150,
      max: 800,
      step: 10,
      default: 320,
      unit: "ms",
    },
    blur: {
      type: "slider",
      label: "Blur",
      min: 0,
      max: 14,
      step: 1,
      default: 6,
      unit: "px",
    },
  },
});
