import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Mask Transition",
  description:
    "The next scene opens up inside a growing circle, diamond, star or heart.",
  category: "Transitions",
  tags: [
    "mask transition",
    "growing shape",
    "iris",
    "circle reveal",
    "clip path",
    "scene change",
    "page transition",
  ],
  whenToUse: [
    "A new picture that opens from the button that was pressed.",
    "Before and after, or day and night, of the same view.",
  ],
  whenNotToUse: [
    "A list that changes while people scan it. A plain fade is calmer there.",
  ],
  notes: [
    'With `from="press"` the shape opens at the last click or tap, or at the button when the keyboard was used. A change without a press opens in the center.',
    "Pass the current scene as `scene` and its content as children. A new `scene` plays the change, and a lower number plays it backwards.",
    "The first scene sets the height, unless the box has one of its own. After that the height stays, and a taller scene scrolls inside.",
    "A scene has the theme's background behind it. Give it its own to change that.",
    "When focus was inside the old scene, it moves to the new one.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    shape: {
      type: "select",
      label: "Shape",
      values: ["circle", "diamond", "star", "heart"],
      default: "circle",
    },
    from: {
      type: "select",
      label: "Opens from",
      values: [
        "center",
        "press",
        "top left",
        "top right",
        "bottom left",
        "bottom right",
      ],
      default: "center",
    },
    turn: {
      type: "slider",
      label: "Turn",
      min: 0,
      max: 180,
      step: 15,
      default: 0,
      unit: "°",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 400,
      max: 2500,
      step: 50,
      default: 900,
      unit: "ms",
    },
  },
});
