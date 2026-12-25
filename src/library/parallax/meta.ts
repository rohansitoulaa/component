import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Parallax",
  description:
    "Near layers move faster than far ones, on scroll or with the pointer, so a flat scene feels deep.",
  category: "Effects",
  tags: ["parallax", "depth", "3d", "layers", "scroll", "camera"],
  whenToUse: [
    "A hero or a banner built from separate layers.",
    "A picture with a clear front and back.",
  ],
  whenNotToUse: [
    "Text people have to read while it moves.",
    "A single flat photo. There is nothing to pull apart.",
  ],
  notes: [
    "Each direct child is a layer, the farthest first. Set `data-depth` from 0 to 1 on one to choose its depth yourself.",
    "The farthest layer stays still. Let the others reach past the edge by `distance`, such as with -inset-6.",
    "On touch screens the pointer version follows the scroll.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    trigger: {
      type: "select",
      label: "Moves with",
      values: ["scroll", "pointer"],
      default: "scroll",
    },
    distance: {
      type: "slider",
      label: "Distance",
      min: 0,
      max: 60,
      step: 2,
      default: 24,
      unit: "px",
    },
  },
});
