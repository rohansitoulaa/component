import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Light Sweep",
  description:
    "A band of light glides once across a surface, such as a picture, a card or a button.",
  category: "Effects",
  tags: [
    "light sweep",
    "shine",
    "shimmer",
    "sheen",
    "glint",
    "gloss",
    "reflection",
  ],
  whenToUse: [
    "A picture, a plan or a main action that should catch the eye once.",
    "A gift card, a ticket or a membership card.",
  ],
  whenNotToUse: [
    "Loading placeholders. This one isn't endless.",
    "More than one or two things on a screen.",
  ],
  notes: [
    "It takes the corners of its content when that is a single element.",
    "On touch screens a tap counts as hover.",
    "Put it inside anything that moves on hover, so the light moves along.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    trigger: {
      type: "select",
      label: "Starts on",
      values: ["view", "hover", "interval"],
      default: "view",
    },
    strength: {
      type: "slider",
      label: "Brightness",
      min: 0.2,
      max: 1,
      step: 0.05,
      default: 0.5,
    },
    width: {
      type: "slider",
      label: "Band width",
      min: 10,
      max: 80,
      step: 5,
      default: 35,
      unit: "%",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 400,
      max: 2500,
      step: 100,
      default: 1000,
      unit: "ms",
    },
    interval: {
      type: "slider",
      label: "Time between, on interval",
      min: 1500,
      max: 10000,
      step: 500,
      default: 4000,
      unit: "ms",
    },
  },
});
