import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Like Button",
  description:
    "The heart pops, a ring and particles fly out, and the count rolls to the new number.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: [
    "like",
    "heart",
    "particles",
    "count",
    "social",
    "favorite",
    "love",
    "save",
  ],
  whenToUse: ["Posts, photos, comments and saved items."],
  whenNotToUse: ["Ratings or votes with more than one choice."],
  notes: [
    "Pass the likes from other people as count. This person's like is added on top.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    color: {
      type: "color",
      label: "Colour",
      default: "var(--destructive)",
    },
    count: {
      type: "slider",
      label: "Count",
      min: 0,
      max: 2000,
      step: 1,
      default: 128,
    },
    particles: {
      type: "slider",
      label: "Particles",
      min: 0,
      max: 20,
      step: 1,
      default: 8,
    },
    spread: {
      type: "slider",
      label: "Spread",
      min: 10,
      max: 60,
      step: 2,
      default: 26,
      unit: "px",
    },
  },
});
