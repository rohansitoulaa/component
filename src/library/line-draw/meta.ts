import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Line Draw",
  description:
    "An SVG picture draws itself line by line, as if someone were sketching it.",
  category: "Effects",
  tags: [
    "line draw",
    "self drawing",
    "sketch",
    "drawing",
    "stroke",
    "outline",
    "signature",
    "svg path",
  ],
  whenToUse: [
    "A signature, a route on a map or a small drawing beside a story.",
    "A line icon that deserves a moment.",
  ],
  whenNotToUse: [
    "Photos, and SVG files inside an img tag. The lines can't be reached there.",
  ],
  notes: [
    "Lines are drawn in the order they have in the SVG. Shapes without a line fade in on their turn.",
    "A fill appears once its outline is there. A line with dashes of its own fades in instead.",
    "The drawing is in the server's HTML. It shows by itself after 4 seconds if the script doesn't arrive.",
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
    duration: {
      type: "slider",
      label: "Duration",
      min: 600,
      max: 6000,
      step: 100,
      default: 2400,
      unit: "ms",
    },
    order: {
      type: "select",
      label: "Lines come",
      values: ["in turn", "together"],
      default: "in turn",
    },
    backwards: { type: "switch", label: "From the other end", default: false },
  },
});
