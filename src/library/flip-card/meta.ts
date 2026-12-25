import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Flip Card",
  description:
    "Turns over with a spring to show its back, by a press anywhere on it or with its button.",
  category: "Cards",
  tags: [
    "flip",
    "turn",
    "3d",
    "back",
    "two sides",
    "reveal",
    "flashcard",
    "spring",
    "details",
  ],
  whenToUse: [
    "A short second layer, such as care notes, an answer or a recipe.",
  ],
  whenNotToUse: ["Anything people must see, because many never turn the card."],
  notes: [
    "Both sides are as tall as the taller one. If you set a height, a longer back scrolls.",
    "The side facing away is skipped by the keyboard and screen readers, and focus moves to the button on the new side.",
    "With reduced motion the new side fades in and nothing turns.",
    "The turn labels stay on one line. On a 280px card they have room for about 24 characters.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    direction: {
      type: "select",
      label: "Direction",
      values: ["horizontal", "vertical"],
      default: "horizontal",
    },
    bounce: {
      type: "slider",
      label: "Bounce",
      min: 0,
      max: 0.3,
      step: 0.05,
      default: 0.3,
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 0.25,
      max: 2,
      step: 0.25,
      default: 1,
      unit: "x",
    },
  },
});
