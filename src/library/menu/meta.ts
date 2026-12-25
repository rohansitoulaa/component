import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Menu",
  description:
    "A button that opens a list of actions. Arrow keys move through it, and typing a letter jumps to an action.",
  category: "Popups",
  tags: [
    "menu",
    "dropdown menu",
    "drop down menu",
    "actions",
    "more options",
    "three dots",
    "kebab menu",
    "overflow menu",
    "submenu",
    "context actions",
    "popup menu",
  ],
  whenToUse: [
    "The menu behind three dots, with what can be done to one photo, row or file.",
    "Actions that don't earn a button of their own on a crowded page.",
  ],
  whenNotToUse: [
    "Picking a value that stays picked. Use Select.",
    "The pages of a site. Use a header.",
    "One or two actions. Show them as buttons.",
  ],
  notes: [
    "Give items alone, or as { label, group: [...] } to put a line around them.",
    "An item with items opens a submenu, one level deep.",
    "To ask first, let onSelect open a Confirm Dialog that stands next to the menu, not inside it. Focus comes back to the menu's button.",
    "shortcut only shows the keys. Listening for them is up to the page.",
    "It uses the browser's popover, so it opens above dialogs and out of scrolling boxes. It needs Chrome 114, Safari 17 or Firefox 125.",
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
      default: "start",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 80,
      max: 400,
      step: 20,
      default: 140,
      unit: "ms",
    },
  },
});
