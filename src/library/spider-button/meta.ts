import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Spider Button",
  description:
    "Casts strands of web at a pointer that comes close. They stick, stretch and snap as it pulls away.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "spider",
    "web",
    "cobweb",
    "strands",
    "superhero",
    "comic",
    "pointer",
    "sticky",
    "halloween",
    "playful",
    "threads",
  ],
  whenToUse: [
    "A film, comic, game or Halloween page.",
    "One button with empty space around it, so there is something to reach across.",
  ],
  whenNotToUse: [
    "Next to other buttons or text, which the web would cover.",
    "Payments and serious decisions.",
  ],
  notes: [
    "Keep about 1.4 times the reach free on every side, 64 pixels at the default. The web doesn't add to the page's size and never catches clicks, but a parent that hides its overflow cuts it off.",
    "Touch and keyboard focus cast the web once in every direction. Reduced motion shows only the web drawn in the corners.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    radius: {
      type: "slider",
      label: "Corner radius",
      min: 4,
      max: 24,
      step: 1,
      default: 24,
      unit: "px",
    },
    reach: {
      type: "slider",
      label: "Reach",
      min: 20,
      max: 100,
      step: 2,
      default: 46,
      unit: "px",
    },
    strands: {
      type: "slider",
      label: "Strands",
      min: 1,
      max: 6,
      step: 1,
      default: 6,
    },
  },
});
