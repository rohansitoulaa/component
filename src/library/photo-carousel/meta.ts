import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Photo Carousel",
  description:
    "Photos to swipe, one after another, with the next one looking in from the edge. It only moves when someone moves it.",
  category: "Sections",
  subCategory: "Photos",
  tags: [
    "photo carousel",
    "image carousel",
    "image slider",
    "photo slider",
    "slideshow",
    "swipe",
    "photo strip",
  ],
  whenToUse: [
    "Photos that go in an order: along a street, through a day, from a wet roof to a dry one.",
    "Each photo has a line that is worth reading.",
  ],
  whenNotToUse: [
    "Photos people want to compare or see all at once. Use Photo Gallery.",
    "One strong photo. Use Hero Photo, or just show it.",
  ],
  notes: [
    "It never moves by itself, so nobody loses the photo they were looking at.",
    "Phones swipe. The two buttons are for a mouse, and the keyboard scrolls the strip with the arrow keys.",
    "All photos get one shape. Set object-position on a photo that loses its subject.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    shape: {
      type: "select",
      label: "Shape",
      values: ["4:3", "4:5"],
      default: "4:3",
    },
    count: {
      type: "slider",
      label: "Photos",
      min: 1,
      max: 6,
      step: 1,
      default: 6,
    },
    words: { type: "switch", label: "Words", default: true },
  },
});
