import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Motion Trail",
  description: "Anything moving leaves fading copies of itself behind.",
  category: "Effects",
  tags: [
    "motion trail",
    "trail",
    "afterimage",
    "ghost copies",
    "echo",
    "speed",
    "onion skin",
  ],
  whenToUse: [
    "Something small that moves fast: a ball, a plane, a badge flying to the basket.",
  ],
  whenNotToUse: [
    "Big or complicated content. Every copy is a full one.",
    "Video and canvas. Their copies are blank.",
  ],
  notes: [
    "Put it round the place where the thing moves, with the thing as its first child. It has no trigger, because the movement is one.",
    "Any way of moving works: CSS, Motion, dragging or your own script.",
    "The copies are gone when it rests, and can't be clicked, focused or read out.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    copies: {
      type: "slider",
      label: "Copies",
      min: 1,
      max: 10,
      step: 1,
      default: 6,
    },
    gap: {
      type: "slider",
      label: "Time between copies",
      min: 10,
      max: 90,
      step: 2,
      default: 34,
      unit: "ms",
    },
    strength: {
      type: "slider",
      label: "Strength",
      min: 0.1,
      max: 1,
      step: 0.05,
      default: 0.5,
    },
  },
});
