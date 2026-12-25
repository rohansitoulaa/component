import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Inline Confirm Button",
  description:
    "Opens into a confirm and a cancel button in place, with a draining line that closes the question when time runs out.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "confirm",
    "delete",
    "inline",
    "timer",
    "dialog",
    "are you sure",
    "confirmation",
    "remove",
    "trash",
  ],
  whenToUse: [
    "Deleting a row or a card without covering the page with a dialog.",
    "Removing a file or emptying the trash, where one click is too easy.",
  ],
  whenNotToUse: [
    "Deletes that need explaining first. Use a dialog.",
    "Actions that can be undone. Use Undo Button.",
  ],
  notes: [
    "The confirm button can open right under the pointer, so it ignores double clicks and looks faded for the first 0.6 seconds, when it takes no clicks.",
    "Focus moves to the cancel button and returns when the question closes. Escape closes the question and leaves a dialog around it open.",
    "The time stops while the pointer or keyboard focus is on the question. Reduced motion shows the seconds left in place of the line.",
    "Labels stay on one line. On a 320px phone, both answers together have room for about 25 characters.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    timeout: {
      type: "slider",
      label: "Question stays",
      min: 1000,
      max: 10000,
      step: 500,
      default: 5000,
      unit: "ms",
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
