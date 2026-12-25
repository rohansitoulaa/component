import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Before After Card",
  description:
    "Two photos of the same place with a handle between them. Drag it across to see what changed.",
  category: "Cards",
  tags: [
    "before",
    "after",
    "compare",
    "comparison",
    "renovation",
    "roofer",
    "builder",
    "cleaner",
    "transformation",
    "photos",
    "results",
  ],
  whenToUse: [
    "Showing finished work: roofs, kitchens, gardens, cleaning, photo editing.",
  ],
  whenNotToUse: [
    "Photos taken from different spots. The two halves have to line up.",
  ],
  notes: [
    "Take both photos from the same spot, or crop them until they match.",
    "Drag anywhere on the photos. A quick flick carries the divider a little further.",
    "The arrow keys move the handle by 5, with Shift by 20. Home and End show one photo whole.",
    "Before is always on the left, also in languages written from the right.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    start: {
      type: "slider",
      label: "Start",
      min: 0,
      max: 100,
      step: 1,
      default: 50,
    },
    shape: {
      type: "select",
      label: "Shape",
      values: ["wide", "photo", "square"],
      default: "photo",
    },
    showLabels: { type: "switch", label: "Labels", default: true },
  },
});
