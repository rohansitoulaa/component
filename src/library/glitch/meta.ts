import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Glitch",
  description:
    "Words or a picture break into slipping slices for a moment, as if malfunctioning, then are whole again.",
  category: "Text",
  tags: [
    "glitch",
    "malfunction",
    "broken screen",
    "distortion",
    "interference",
    "static",
    "cyberpunk",
  ],
  whenToUse: [
    "A title or picture for a game, a thriller, a hacker story or a band.",
  ],
  whenNotToUse: [
    "Anything that must look dependable, such as a bank or a clinic.",
    "Video, canvas and embedded pages. The slices are copies, and those copy as blank.",
  ],
  notes: [
    "It stays under three flashes a second: each slice jumps twice at most, and runs start at least 1.2 seconds apart. A trigger that comes sooner is ignored.",
    "On touch screens a tap counts as hover.",
    "The colour edges use the theme's primary and destructive colours.",
    "The real words or picture stay in place, so screen readers notice nothing.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    trigger: {
      type: "select",
      label: "Starts on",
      values: ["view", "hover", "interval"],
      default: "view",
    },
    strength: {
      type: "slider",
      label: "Strength",
      min: 0.2,
      max: 2.5,
      step: 0.1,
      default: 1,
    },
    slices: {
      type: "slider",
      label: "Slices",
      min: 3,
      max: 14,
      step: 1,
      default: 7,
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 1500,
      step: 100,
      default: 700,
      unit: "ms",
    },
    interval: {
      type: "slider",
      label: "Time between, on interval",
      min: 2000,
      max: 12000,
      step: 500,
      default: 5000,
      unit: "ms",
    },
  },
});
