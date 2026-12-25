import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tilt Card",
  description:
    "Leans toward the pointer while its layers separate in depth and a soft light moves across the picture.",
  category: "Cards",
  tags: [
    "tilt",
    "3d",
    "parallax",
    "depth",
    "layers",
    "perspective",
    "glare",
    "pointer",
    "poster",
  ],
  whenToUse: ["One or a few featured items, such as an event, game or album."],
  whenNotToUse: ["Long lists and dense pages, where cards should hold still."],
  notes: [
    "The depth shows best with a foreground picture that has a see-through background. Keep its subject away from the sides.",
    "Touch screens and reduced motion get a flat card.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    maxTilt: {
      type: "slider",
      label: "Tilt",
      min: 0,
      max: 25,
      step: 1,
      default: 10,
      unit: "°",
    },
    depth: {
      type: "slider",
      label: "Depth",
      min: 0,
      max: 120,
      step: 5,
      default: 50,
      unit: "px",
    },
    glare: { type: "switch", label: "Light", default: true },
  },
});
