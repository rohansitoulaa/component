import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Starfield Button",
  description:
    "Two small lights travel around the frame, and hovering fills the button with pixel stars that twinkle at different speeds.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "stars",
    "starfield",
    "space",
    "night sky",
    "twinkle",
    "sparkle",
    "pixel",
    "retro",
    "glow",
    "launch",
    "astronomy",
    "canvas",
  ],
  whenToUse: [
    "A launch, a science page or a retro game.",
    "A main action that should feel a little magical on hover.",
  ],
  whenNotToUse: [
    "More than one per screen, because the lights never stop.",
    "Very narrow buttons, where the stars have no room.",
  ],
  notes: [
    "The ring follows the corners of the button up to a radius of 44px, so a pill can be 88px tall.",
    "Stars behind the label are faint, so the label stays easy to read.",
    "The lights stop while the button is off screen, and stand still on touch screens. Reduced motion shows a still sky on hover.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    color: { type: "color", label: "Colour", default: "var(--primary)" },
    density: {
      type: "slider",
      label: "Stars",
      min: 10,
      max: 80,
      step: 2,
      default: 34,
    },
    twinkle: {
      type: "slider",
      label: "Twinkle speed",
      min: 0.25,
      max: 3,
      step: 0.25,
      default: 1,
      unit: "x",
    },
    speed: {
      type: "slider",
      label: "Lap time",
      min: 2,
      max: 20,
      step: 1,
      default: 8,
      unit: "s",
    },
  },
});
