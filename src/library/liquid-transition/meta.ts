import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Liquid Transition",
  description: "Liquid floods in, fills the box and turns into the next scene.",
  category: "Transitions",
  tags: ["fluid", "flood", "wave", "pour", "scene change", "page transition"],
  whenToUse: [
    "Scenes about drinks, water, paint or anything else that flows.",
    "A bold change between two pictures or page sections.",
  ],
  whenNotToUse: [
    "Dense screens and forms. The colour covers everything for a moment.",
  ],
  notes: [
    "The liquid has the theme's primary colour.",
    "Pass the current scene as `scene` and its content as children. A new `scene` plays the change, and a lower number plays it backwards.",
    "The first scene sets the height, unless the box has one of its own. After that the height stays, and a taller scene scrolls inside.",
    "A scene has the theme's background behind it. Give it its own to change that.",
    "When focus was inside the old scene, it moves to the new one.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    from: {
      type: "select",
      label: "Comes from",
      values: ["bottom", "top", "left", "right"],
      default: "bottom",
    },
    waves: {
      type: "slider",
      label: "Waves",
      min: 0.5,
      max: 4,
      step: 0.5,
      default: 1.5,
    },
    waveHeight: {
      type: "slider",
      label: "Wave height",
      min: 2,
      max: 20,
      step: 1,
      default: 9,
      unit: "%",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 400,
      max: 2500,
      step: 50,
      default: 1300,
      unit: "ms",
    },
  },
});
