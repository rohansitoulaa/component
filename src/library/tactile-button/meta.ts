import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tactile Button",
  description:
    "A raised cap that sinks flush with its base when pressed and springs back on release.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["press", "3d", "key", "spring", "playful"],
  whenToUse: [
    "Playful products, games and learning apps, where pressing should feel good.",
  ],
  whenNotToUse: [
    "Quiet, formal screens.",
    "Rows of small actions, because the raised edge takes extra height.",
  ],
  notes: [
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    tone: {
      type: "select",
      label: "Tone",
      values: ["primary", "secondary", "destructive"],
      default: "primary",
    },
    depth: {
      type: "slider",
      label: "Depth",
      min: 2,
      max: 14,
      step: 1,
      default: 6,
      unit: "px",
    },
    bounce: {
      type: "slider",
      label: "Bounce",
      min: 0,
      max: 0.3,
      step: 0.05,
      default: 0.3,
    },
  },
});
