import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Popover",
  description:
    "A small box next to the button that opens it, for a list, a few fields or some extra detail. It finds a side with room.",
  category: "Popups",
  tags: [
    "popover",
    "popup",
    "pop up",
    "bubble",
    "callout",
    "flyout",
    "anchored",
    "info box",
    "more details",
    "floating panel",
    "popup next to a button",
  ],
  whenToUse: [
    "Detail that few people need, next to what it is about.",
    "One or two fields that change something on the spot, such as a filter.",
  ],
  whenNotToUse: [
    "A list of actions. Use Menu.",
    "One line that names an icon. Use Tooltip.",
    "Something that has to be finished first. Use Dialog.",
  ],
  notes: [
    "It follows its button while the page scrolls, and closes when the button leaves the screen.",
    "Focus moves into it. Put data-autofocus on a field to start there. Tab past the end closes it.",
    "It uses the browser's popover, so it opens above dialogs and out of scrolling boxes. It needs Chrome 114, Safari 17 or Firefox 125.",
    "Its place is measured by script, because Firefox before 147 and Safari before 26 can't do it in CSS.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    side: {
      type: "select",
      label: "Side",
      values: ["top", "bottom", "left", "right"],
      default: "bottom",
    },
    align: {
      type: "select",
      label: "Lines up with",
      values: ["start", "center", "end"],
      default: "center",
    },
    gap: {
      type: "slider",
      label: "Space between",
      min: 0,
      max: 24,
      step: 1,
      default: 8,
      unit: "px",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 80,
      max: 400,
      step: 20,
      default: 160,
      unit: "ms",
    },
  },
});
