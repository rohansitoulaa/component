import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Shape Transition",
  description:
    "Bars, tiles, diagonal stripes or dots sweep across the box and uncover the next scene.",
  category: "Transitions",
  tags: [
    "shape transition",
    "sweep",
    "wipe",
    "blinds",
    "bars",
    "tiles",
    "diagonals",
    "scene change",
    "page transition",
  ],
  whenToUse: [
    "Slides, menus and posters with a strong graphic look.",
    "Two scenes that have nothing in common. The colour in between separates them.",
  ],
  whenNotToUse: [
    "A quiet page. For a moment the whole box is one bright colour.",
  ],
  notes: [
    "The shapes have the theme's primary colour and a second shade of it.",
    "A tall box gets fewer tiles or dots in a row than `count` when there would be more than 160.",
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
      values: ["bars", "tiles", "diagonals", "dots"],
      default: "bars",
    },
    count: {
      type: "slider",
      label: "Count",
      min: 3,
      max: 14,
      step: 1,
      default: 6,
    },
    from: {
      type: "select",
      label: "Comes from",
      values: ["left", "right", "top", "bottom"],
      default: "left",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 400,
      max: 2500,
      step: 50,
      default: 1200,
      unit: "ms",
    },
  },
});
