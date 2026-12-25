import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Burst",
  description:
    "Lines and dots shoot out from the edge of something the moment it appears.",
  category: "Effects",
  tags: ["burst", "lines shoot out", "rays", "spark", "celebrate", "attention"],
  whenToUse: [
    "The moment something is saved, won or unlocked.",
    "A new badge or price that should be noticed once.",
  ],
  whenNotToUse: [
    "Large showers of confetti. Use Particles.",
    "Anything that repeats all day.",
  ],
  notes: [
    "To set it off from a click, change `replay` in the handler and set `trigger` to manual.",
    "It starts behind the content, so put it round something with a background or clear edges.",
    "Lines are cut short near the edge of the window. Bursts add up to 3 at once, and more are skipped.",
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
      label: "Pieces",
      min: 6,
      max: 40,
      step: 1,
      default: 18,
    },
    spread: {
      type: "slider",
      label: "Distance",
      min: 20,
      max: 100,
      step: 2,
      default: 44,
      unit: "px",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 1500,
      step: 50,
      default: 700,
      unit: "ms",
    },
    pieces: {
      type: "select",
      label: "Made of",
      values: ["both", "lines", "dots"],
      default: "both",
    },
  },
});
