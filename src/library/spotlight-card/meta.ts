import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Spotlight Card",
  description:
    "A soft light and a lit stretch of border follow the pointer across the card.",
  category: "Cards",
  tags: [
    "spotlight",
    "glow",
    "light",
    "border",
    "hover",
    "pointer",
    "cursor",
    "feature",
  ],
  whenToUse: [
    "A small grid of features or services with little or no imagery.",
  ],
  whenNotToUse: ["Cards filled with a picture, which would hide the light."],
  notes: [
    "On touch screens the light appears under the finger. With the keyboard it moves to the focused link or button.",
    "With reduced motion the light fades in at the top and stays there.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    color: { type: "color", label: "Colour", default: "var(--primary)" },
    size: {
      type: "slider",
      label: "Reach",
      min: 100,
      max: 600,
      step: 20,
      default: 280,
      unit: "px",
    },
    strength: {
      type: "slider",
      label: "Strength",
      min: 0,
      max: 40,
      step: 2,
      default: 16,
      unit: "%",
    },
  },
});
