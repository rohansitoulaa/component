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
  ],
  version: "1.0.3",
  added: "2026-12-25",
  updated: "2026-12-25",
});
