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
    "Reduced motion swaps the sides without turning.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
