import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Steps",
  description:
    "Things in a real order: the plan for a morning with its times, or what to do while you wait.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "steps",
    "how it works",
    "process",
    "timeline",
    "schedule",
    "instructions",
    "what happens next",
    "trades",
  ],
  whenToUse: [
    "Something that happens in order: a visit, a delivery, a first day.",
    "Instructions that somebody follows one after the other.",
  ],
  whenNotToUse: [
    "Things without an order. Use Feature Grid.",
    "Progress through a form.",
  ],
  notes: [
    "Use numbers only for what the reader does in that order. A plan reads better with times.",
    "On a wide screen the heading and photo stay in view while the steps pass. They stop 7rem from the top, which clears a sticky header. Set `--steps-top` for another distance.",
    "The business and people are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    marker: {
      type: "select",
      label: "Before each step",
      values: ["time", "number", "none"],
      default: "time",
    },
    tone: {
      type: "select",
      label: "Ground",
      values: ["plain", "muted"],
      default: "plain",
    },
    image: { type: "switch", label: "Photo", default: true },
  },
});
