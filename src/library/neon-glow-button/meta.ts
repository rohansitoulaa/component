import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Neon Glow Button",
  description:
    "A thin coloured outline that lights up like a neon sign on hover, as six rings of light turn against each other.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "neon",
    "glow",
    "neon sign",
    "gradient",
    "rings",
    "hover",
    "light up",
    "colourful",
    "nightlife",
    "music",
    "gaming",
  ],
  whenToUse: [
    "The main action on an event, music, nightlife or gaming page.",
    "A quiet page that can afford one loud button.",
  ],
  whenNotToUse: [
    "Several buttons side by side, because their light runs together.",
    "Forms and settings, where nothing should compete with the content.",
  ],
  notes: [
    "Leave about 1.5 times the glow size free on every side, 30 pixels at the default. The light doesn't add to the page's size, but a parent that hides its overflow cuts it off.",
    "Keyboard focus shows a different effect: the light breathes three times and then stays on. The focus outline is always there as well.",
    "A tap lights it for a moment. Reduced motion shows the light without the turning.",
    "All three hues are worked out from one colour, so a gray gets a hue of its own. Pass a real colour if your primary is black or gray.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    color: { type: "color", label: "Colour", default: "var(--primary)" },
    hueSpread: {
      type: "slider",
      label: "Hue spread",
      min: 0,
      max: 120,
      step: 5,
      default: 60,
      unit: "°",
    },
    glow: {
      type: "slider",
      label: "Glow",
      min: 6,
      max: 36,
      step: 2,
      default: 20,
      unit: "px",
    },
    speed: {
      type: "slider",
      label: "Lap time",
      min: 1,
      max: 10,
      step: 0.5,
      default: 3,
      unit: "s",
    },
  },
});
