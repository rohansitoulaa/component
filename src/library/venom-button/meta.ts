import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Venom Button",
  description:
    "Dark liquid threads stretch out of the button, cling to the pointer as it passes and spring back when it gets away.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "venom",
    "liquid",
    "slime",
    "goo",
    "symbiote",
    "threads",
    "sticky",
    "black",
    "cursor",
    "ink",
    "pointer",
    "creepy",
    "halloween",
    "playful",
  ],
  whenToUse: [
    "A film, game, album or Halloween page with a dark sense of humour.",
    "One button with empty space around it, so there is something to reach across.",
  ],
  whenNotToUse: [
    "Next to other buttons or text, which the threads would cover.",
    "Payments and serious decisions.",
  ],
  notes: [
    "Keep the reach free on every side, 56 pixels at the default. The threads don't add to the page's size and never catch clicks, but a parent that hides its overflow cuts them off.",
    "Touch and keyboard focus make the threads lash out once. Reduced motion shows a plain pill.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-25",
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
      min: 24,
      max: 120,
      step: 4,
      default: 56,
      unit: "px",
    },
    threads: {
      type: "slider",
      label: "Threads",
      min: 1,
      max: 5,
      step: 1,
      default: 5,
    },
  },
});
