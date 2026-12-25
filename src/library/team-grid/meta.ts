import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Team Grid",
  description:
    "The people of a place in the order their day starts, with photos that get shorter from one to the next.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "team",
    "people",
    "staff",
    "about us",
    "who we are",
    "meet the team",
    "crew",
    "hotel",
    "restaurant",
  ],
  whenToUse: [
    "Three to eight people whose work a visitor will notice.",
    "When you have photos of people at work.",
  ],
  whenNotToUse: [
    "A directory to search, or more than eight people.",
    "One person. Use Profile Card.",
  ],
  notes: [
    "Give the people in the order you want. The section doesn't sort them.",
    "Every photo is cropped, on a phone to 4:3 and wider up to tall. Set object-position on it so the hands stay in view.",
    "The business and people are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  options: {
    falling: { type: "switch", label: "Falling photos", default: true },
    columns: {
      type: "slider",
      label: "Side by side",
      min: 3,
      max: 4,
      step: 1,
      default: 4,
    },
    order: {
      type: "select",
      label: "Order",
      values: ["time", "name"],
      default: "time",
    },
  },
});
