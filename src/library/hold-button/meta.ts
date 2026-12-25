import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Hold Button",
  description:
    "Fills while it is held down and acts only when the fill completes. Letting go early drains it.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "hold",
    "confirm",
    "delete",
    "progress",
    "long press",
    "press and hold",
    "trash",
    "accidental taps",
  ],
  whenToUse: [
    "Actions that are hard to take back, such as emptying the trash, without stopping people with a dialog.",
    "Places where a stray tap would do harm.",
  ],
  whenNotToUse: [
    "Everyday actions. Holding slows people down.",
    "Actions that can be undone. Use Undo Button.",
  ],
  notes: [
    "Works by holding Space or Enter too. A short press does nothing but show a hint.",
    "When assistive tech sends a plain click, the first asks for a second, which completes it within 5 seconds.",
    "Assistive tech that imitates a real mouse click has to hold, because the button can't tell it from a mouse. Offer another way to do the action if that matters.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.3",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    duration: {
      type: "slider",
      label: "Hold time",
      min: 400,
      max: 4000,
      step: 100,
      default: 1200,
      unit: "ms",
    },
    tone: {
      type: "select",
      label: "Colour",
      values: ["destructive", "primary"],
      default: "destructive",
    },
    fillFrom: {
      type: "select",
      label: "Fill from",
      values: ["left", "bottom"],
      default: "left",
    },
    resetAfter: {
      type: "slider",
      label: "Check stays",
      min: 500,
      max: 4000,
      step: 250,
      default: 1500,
      unit: "ms",
    },
  },
});
