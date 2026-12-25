import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Slide to Confirm",
  description:
    "Drag the handle across the track to confirm. Past a set point it finishes by itself, then shows progress and a check.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "slide",
    "swipe",
    "confirm",
    "drag",
    "async",
    "payment",
    "unlock",
    "pay",
    "checkout",
    "accidental taps",
  ],
  whenToUse: [
    "Payments at checkout, bookings and other big steps, above all on phones, where accidental taps are common.",
  ],
  whenNotToUse: [
    "Small actions, or several on one screen.",
    "Narrow spaces. The track needs about 280px.",
  ],
  notes: [
    "Enter or Space on the handle confirms without dragging.",
    "Return a promise from onConfirm to show the spinner until it settles. If it rejects, the handle slides back and onFail gets the error.",
    "Labels stay on one line. About 25 characters fit beside the handle at the normal width.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    threshold: {
      type: "slider",
      label: "Finishes by itself at",
      min: 0.3,
      max: 1,
      step: 0.05,
      default: 0.7,
    },
    shimmer: {
      type: "slider",
      label: "Shimmer time",
      min: 1,
      max: 8,
      step: 0.5,
      default: 3,
      unit: "s",
    },
    resetAfter: {
      type: "slider",
      label: "Result stays",
      min: 500,
      max: 6000,
      step: 250,
      default: 2500,
      unit: "ms",
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
