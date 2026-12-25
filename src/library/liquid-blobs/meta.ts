import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Liquid Blobs",
  description:
    "Drops pull away from the edge of something, stretch, and melt back in like water.",
  category: "Effects",
  tags: [
    "liquid blobs",
    "liquid motion",
    "metaballs",
    "gooey",
    "goo",
    "drops",
    "merge",
    "stretch",
  ],
  whenToUse: ["A button or badge with one plain colour, on a playful page."],
  whenNotToUse: [
    "Content without a background. There is no edge for the drops to come from.",
    "Pages where things should hold still.",
  ],
  notes: [
    "The drops take the background colour of a single element inside, so it seems to be made of the liquid.",
    "To set it off from a click, change `replay` in the handler and set `trigger` to manual.",
    "On touch screens a tap counts as hover.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    trigger: {
      type: "select",
      label: "Starts on",
      values: ["view", "hover"],
      default: "view",
    },
    count: {
      type: "slider",
      label: "Drops",
      min: 1,
      max: 12,
      step: 1,
      default: 7,
    },
    spread: {
      type: "slider",
      label: "Distance",
      min: 20,
      max: 90,
      step: 2,
      default: 44,
      unit: "px",
    },
    size: {
      type: "slider",
      label: "Drop size",
      min: 6,
      max: 24,
      step: 1,
      default: 13,
      unit: "px",
    },
    stickiness: {
      type: "slider",
      label: "Stickiness",
      min: 0,
      max: 70,
      step: 2,
      default: 36,
      unit: "px",
    },
  },
});
