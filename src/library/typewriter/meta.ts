import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Typewriter",
  description:
    "Text shows up one letter at a time behind a caret. A list is typed, erased and replaced.",
  category: "Text",
  tags: [
    "typewriter",
    "typing",
    "caret",
    "blinking cursor",
    "one letter at a time",
    "rotating words",
    "headline",
  ],
  whenToUse: ["A short headline, or one line that names what you offer."],
  whenNotToUse: [
    "Paragraphs. Reading at typing speed is slow.",
    "Instructions and errors, which must be readable at once.",
  ],
  notes: [
    "The space for the longest text is held from the start, so nothing below moves.",
    "Screen readers get every text once, whole. Without JavaScript or with reduced motion, one text stands still.",
    "New text keeps the letters it shares with the old one and types on from there.",
    "Loop never ends. Turn it on only where the page also has a way to stop it.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    speed: {
      type: "slider",
      label: "Time per letter",
      min: 20,
      max: 200,
      step: 5,
      default: 60,
      unit: "ms",
    },
    hold: {
      type: "slider",
      label: "Pause before erasing",
      min: 400,
      max: 4000,
      step: 100,
      default: 1600,
      unit: "ms",
    },
    caret: {
      type: "select",
      label: "Caret",
      values: ["bar", "block", "underline", "none"],
      default: "bar",
    },
    natural: { type: "switch", label: "Uneven rhythm", default: true },
    loop: { type: "switch", label: "Loop", default: false },
  },
});
