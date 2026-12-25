import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Pop In",
  description:
    "Bounces into view, a little past its place and back, alone or one after another.",
  category: "Effects",
  tags: [
    "pop in",
    "pop up",
    "overshoot",
    "bounce",
    "spring",
    "entrance",
    "appear",
    "one by one",
  ],
  whenToUse: [
    "Something new that deserves a look: a badge, a notice, a result.",
    "A small group of cards or pictures that arrives one by one.",
  ],
  whenNotToUse: [
    "Menus and lists people open many times a day. The wait gets in the way.",
    "Whole paragraphs of text.",
  ],
  notes: [
    "Each direct child is one item, and pops when it comes into view. A child added later pops too.",
    "It can hold the layout itself: give it the grid or flex classes.",
    "Near the edge of the window it overshoots less, so the page never scrolls sideways.",
    "The items are in the server's HTML. They show by themselves after 4 seconds if the script doesn't arrive.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    from: {
      type: "select",
      label: "Comes from",
      values: ["center", "below", "above", "left", "right"],
      default: "center",
    },
    overshoot: {
      type: "slider",
      label: "Overshoot",
      min: 0,
      max: 40,
      step: 1,
      default: 18,
      unit: "%",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 1500,
      step: 50,
      default: 650,
      unit: "ms",
    },
    stagger: {
      type: "slider",
      label: "Wait between items",
      min: 0,
      max: 200,
      step: 10,
      default: 80,
      unit: "ms",
    },
  },
});
