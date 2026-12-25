import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Orbit Border Button",
  description:
    "A blurred trail of light circles the border, then stretches into a full glowing ring on hover.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "border",
    "glow",
    "orbit",
    "loop",
    "call to action",
    "highlight",
    "attention",
    "stand out",
    "pricing",
    "upgrade",
  ],
  whenToUse: [
    "One highlighted action on a page, such as the best plan on a pricing page or a launch.",
  ],
  whenNotToUse: [
    "More than one per screen. The constant movement pulls the eye.",
    "Pages people read for a long time.",
  ],
  notes: [
    "The ring follows the corners of the button up to a radius of 44px, so a pill can be 88px tall.",
    "Touch screens and reduced motion show the full ring, without movement.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.4",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    color: {
      type: "color",
      label: "Colour",
      default: "var(--primary)",
    },
    speed: {
      type: "slider",
      label: "Lap time",
      min: 1,
      max: 12,
      step: 0.5,
      default: 4,
      unit: "s",
    },
    trail: {
      type: "slider",
      label: "Trail",
      min: 5,
      max: 90,
      step: 5,
      default: 30,
      unit: "%",
    },
    thickness: {
      type: "slider",
      label: "Thickness",
      min: 1,
      max: 6,
      step: 1,
      default: 2,
      unit: "px",
    },
    glow: {
      type: "slider",
      label: "Glow",
      min: 0,
      max: 24,
      step: 1,
      default: 8,
      unit: "px",
    },
  },
});
