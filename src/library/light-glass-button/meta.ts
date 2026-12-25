import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Light Glass Button",
  description:
    "Frosted glass with a light inside that follows the pointer, while the nearest part of the edge catches a glint.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "glass",
    "frosted",
    "blur",
    "glassmorphism",
    "specular",
    "glint",
    "shine",
    "light",
    "pointer",
    "reflection",
    "glow",
    "edge",
  ],
  whenToUse: [
    "On top of a photo, a video or a colourful background.",
    "A second action on a hero, where a solid button would cover the picture.",
  ],
  whenNotToUse: [
    "Plain backgrounds. With nothing behind it, glass is only a gray button.",
    "Very busy pictures, unless you raise the frost.",
  ],
  notes: [
    "The label's contrast depends on what lies behind the glass. Check it on your own picture and raise the frost if it is hard to read.",
    "The edge glint turns to the pointer before it arrives, within the reach.",
    "Touch lights the glass under the finger. Reduced motion lights it on hover without following.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    color: { type: "color", label: "Colour", default: "var(--primary)" },
    reach: {
      type: "slider",
      label: "Reach",
      min: 0,
      max: 240,
      step: 10,
      default: 120,
      unit: "px",
    },
    blur: {
      type: "slider",
      label: "Blur",
      min: 0,
      max: 30,
      step: 1,
      default: 12,
      unit: "px",
    },
    frost: {
      type: "slider",
      label: "Frost",
      min: 20,
      max: 95,
      step: 5,
      default: 70,
      unit: "%",
    },
  },
});
