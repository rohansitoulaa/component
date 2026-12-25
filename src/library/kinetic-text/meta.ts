import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Kinetic Text",
  description:
    "Letters flip, spin or fly in from all sides, one after another, until they stand as a word.",
  category: "Text",
  tags: [
    "kinetic typography",
    "moving text",
    "letters flipping",
    "letters spinning",
    "split text",
    "stagger",
    "headline",
  ],
  whenToUse: [
    "A title or a short line that opens a page.",
    "One word in a headline that changes now and then.",
  ],
  whenNotToUse: [
    "Paragraphs and labels. Reading waits until the letters land.",
    "Text filled with a gradient. The letters move on their own, outside the fill.",
  ],
  notes: [
    "It plays when it comes into view and again when the text changes. A change halfway lets the old letters fade from where they are.",
    "Letters land exactly where the browser sets them, so nothing jumps at the end.",
    "Joined scripts such as Arabic and Hindi move word by word, and so does text over 120 letters.",
    "Screen readers and copying get the plain text.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    movement: {
      type: "select",
      label: "Movement",
      values: ["flip", "spin", "scatter"],
      default: "flip",
    },
    order: {
      type: "select",
      label: "First letter",
      values: ["start", "end", "center", "random"],
      default: "start",
    },
    duration: {
      type: "slider",
      label: "Time per letter",
      min: 200,
      max: 2000,
      step: 50,
      default: 800,
      unit: "ms",
    },
    stagger: {
      type: "slider",
      label: "Delay per letter",
      min: 0,
      max: 150,
      step: 5,
      default: 45,
      unit: "ms",
    },
  },
});
