import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Card Stack",
  description:
    "A deck of cards. Throw the front one aside and it goes to the back while the next moves up.",
  category: "Cards",
  tags: [
    "stack",
    "deck",
    "pile",
    "swipe",
    "drag",
    "throw",
    "shuffle",
    "carousel",
    "gallery",
  ],
  whenToUse: [
    "A few cards of equal weight to look through, such as photos, tips or quiz questions.",
  ],
  whenNotToUse: ["Things people compare, because only one shows at a time."],
  notes: [
    "Swipe or drag, use the two buttons, or press the left and right arrow keys while focus is inside.",
    "Swiping up and down still scrolls the page.",
    "Give it a wide container, so a thrown card has room to leave.",
    "Only the front card can be reached by keyboard and screen readers.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    visible: {
      type: "slider",
      label: "Cards showing",
      min: 1,
      max: 4,
      step: 1,
      default: 3,
    },
  },
});
