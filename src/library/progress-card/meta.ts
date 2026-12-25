import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Progress Card",
  description:
    "An order, course or project with its steps on a line. Each circle fills up as its step gets done.",
  category: "Cards",
  tags: [
    "progress",
    "steps",
    "stepper",
    "timeline",
    "order",
    "tracking",
    "delivery",
    "course",
    "lesson",
    "project",
    "milestones",
  ],
  whenToUse: [
    "Anything people wait for or work through in a fixed order, with three to seven steps.",
  ],
  whenNotToUse: ["One number that changes over time. Use the Stat Card."],
  notes: [
    "Raise done and the steps fill one after another. Lower it and they empty the same way.",
    "stepProgress fills the circle of the current step, from 0 to 1.",
    "Across falls back to a column when the card is narrower than 34rem.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    done: {
      type: "slider",
      label: "Steps done",
      min: 0,
      max: 4,
      step: 1,
      default: 2,
    },
    stepProgress: {
      type: "slider",
      label: "Current step",
      min: 0,
      max: 1,
      step: 0.05,
      default: 0.4,
    },
    direction: {
      type: "select",
      label: "Direction",
      values: ["down", "across"],
      default: "down",
    },
  },
});
