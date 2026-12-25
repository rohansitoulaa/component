import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tooltip",
  description:
    "A few words above a button when the mouse rests on it. The first one waits a moment, and the ones after it don't.",
  category: "Popups",
  tags: [
    "tooltip",
    "hint",
    "tip",
    "hover text",
    "help text",
    "title",
    "label on hover",
    "keyboard shortcut",
    "explain an icon",
    "popup on hover",
  ],
  whenToUse: [
    "The name of an icon button, or the keys that do the same.",
    "A toolbar, where people look from one button to the next.",
  ],
  whenNotToUse: [
    "Anything people need to go on. A finger never sees it, so write that on the page.",
    "Links, buttons or more than a line of text. Use Popover.",
  ],
  notes: [
    "It shows for the mouse and for keyboard focus, never for touch.",
    "It isn't the button's name. An icon button still needs its own label.",
    "A button with the disabled attribute gets no mouse, so use aria-disabled when it has to explain itself.",
    "Escape closes it, and the mouse can move onto it.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    side: {
      type: "select",
      label: "Side",
      values: ["top", "bottom", "left", "right"],
      default: "top",
    },
    delay: {
      type: "slider",
      label: "First wait",
      min: 0,
      max: 1500,
      step: 50,
      default: 500,
      unit: "ms",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 60,
      max: 400,
      step: 10,
      default: 130,
      unit: "ms",
    },
  },
});
