import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Accordion Cards",
  description:
    "A row of picture panels. The chosen one widens and its text appears while the others make room.",
  category: "Cards",
  tags: [
    "accordion",
    "expand",
    "panels",
    "gallery",
    "widen",
    "collapse",
    "images",
    "row",
  ],
  whenToUse: [
    "Three to six picture-led choices, such as rooms, seasons or services.",
  ],
  whenNotToUse: ["Questions and answers, or anything mostly text."],
  notes: [
    "One panel is always open.",
    "The panels stack when their container is narrower than 32rem.",
    "Titles stay on one line. Stacked at 280px they have room for about 28 characters.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    openOn: {
      type: "select",
      label: "Open on",
      values: ["press", "hover"],
      default: "press",
    },
    height: {
      type: "slider",
      label: "Height",
      min: 280,
      max: 560,
      step: 8,
      default: 384,
      unit: "px",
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
