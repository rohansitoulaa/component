import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Drawer",
  description:
    "A panel that slides in from the right, the left or the bottom. It follows the finger, and a flick sends it away.",
  category: "Popups",
  tags: [
    "drawer",
    "sheet",
    "side sheet",
    "bottom sheet",
    "side panel",
    "slide over",
    "off canvas",
    "slide in panel",
    "popup",
    "modal",
    "swipe to close",
    "filters panel",
  ],
  whenToUse: [
    "More than fits a dialog, while the page behind stays where it was: filters, details, a list.",
    "A sheet from the bottom on phones, where a thumb reaches it.",
  ],
  whenNotToUse: [
    "A short question. Use Dialog.",
    "A shopping bag. Cart Drawer has that ready.",
  ],
  notes: [
    "A finger can take it anywhere. A mouse takes it by the top. Something inside that has its own drag needs data-no-drag.",
    "It can be caught while it moves, also on its way out.",
    "What it holds scrolls first. Once that is at its top, pulling down moves the drawer.",
    "Any button inside with data-close closes it. Focus starts on the part that scrolls, or on a field with data-autofocus.",
    "What it holds stays on the page while it's closed, typed text included.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    side: {
      type: "select",
      label: "Side",
      values: ["right", "left", "bottom"],
      default: "right",
    },
    size: {
      type: "slider",
      label: "Width at the side",
      min: 280,
      max: 640,
      step: 20,
      default: 400,
      unit: "px",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 100,
      max: 500,
      step: 10,
      default: 250,
      unit: "ms",
    },
  },
});
