import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Impact Shake",
  description:
    "The whole frame shakes for a moment, as if something heavy just landed on it.",
  category: "Effects",
  tags: [
    "impact shake",
    "screen shake",
    "camera shake",
    "shake",
    "rumble",
    "hit",
    "landing",
  ],
  whenToUse: [
    "Something heavy lands: a stamp, a big number, a title.",
    "A game or a story that needs a hit.",
  ],
  whenNotToUse: [
    "A wrong password. Say what is wrong instead.",
    "Pages people read or fill in for long.",
  ],
  notes: [
    "Set `delay` to the time the thing needs to land, or change `replay` when it does.",
    "Fixed elements inside it move along while it shakes.",
    "A second hit adds to the first one. Three are felt at once at most.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    strength: {
      type: "slider",
      label: "Strength",
      min: 0.2,
      max: 3,
      step: 0.1,
      default: 1,
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 200,
      max: 1000,
      step: 50,
      default: 500,
      unit: "ms",
    },
    direction: {
      type: "select",
      label: "Direction",
      values: ["every", "down", "sideways"],
      default: "every",
    },
  },
});
