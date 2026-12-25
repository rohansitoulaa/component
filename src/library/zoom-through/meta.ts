import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Zoom Through",
  description:
    "The camera dives into one point of a scene and comes out in the next one.",
  category: "Transitions",
  tags: [
    "zoom through",
    "camera dive",
    "fly through",
    "zoom in",
    "portal",
    "scene change",
    "page transition",
  ],
  whenToUse: [
    "A story where each picture hides the next: a window, a door, a screen.",
    "From an overview into one of its details, such as a map and a place.",
  ],
  whenNotToUse: [
    "Text people are still reading. The old scene grows far past the edges.",
    "Steps that change many times a minute. A dive is a lot of movement.",
  ],
  notes: [
    "`x` and `y` belong to the scene they are passed with. Going back comes out of that same point.",
    "Pass the current scene as `scene` and its content as children. A new `scene` plays the change, and a lower number plays it backwards.",
    "The first scene sets the height, unless the box has one of its own. After that the height stays, and a taller scene scrolls inside.",
    "A scene has the theme's background behind it. Give it its own to change that.",
    "When focus was inside the old scene, it moves to the new one.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    depth: {
      type: "slider",
      label: "Zoom",
      min: 2,
      max: 12,
      step: 0.5,
      default: 6,
      unit: "x",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 400,
      max: 2500,
      step: 50,
      default: 1100,
      unit: "ms",
    },
  },
});
