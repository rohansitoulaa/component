import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Animated Icon",
  description:
    "Ten icons that each act out what they do: a bin lifts its lid, a letter drops into the tray, a plane flies off and lands.",
  category: "Icons",
  tags: [
    "set",
    "svg",
    "trash",
    "delete",
    "mail",
    "inbox",
    "gear",
    "settings",
    "search",
    "toolbar",
  ],
  whenToUse: [
    "Inside a button or link, where a small movement confirms what the icon means.",
    "On its own beside a heading.",
  ],
  whenNotToUse: [
    "A long list with the same icon on every row. The movement follows the pointer down the page.",
    "Something to press. An icon alone does nothing, so put it in Icon Button.",
  ],
  notes: [
    "It plays when the button or link around it is hovered, focused with the keyboard or tapped. Alone, it plays when the icon itself is.",
    'On a filled button, set accent to "currentColor", so the moving parts stand out.',
    "Pass your own svg as children and pick a motion for it. The whole icon moves as one piece.",
    "Reduced motion keeps the icons still.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    size: {
      type: "slider",
      label: "Size",
      min: 16,
      max: 64,
      step: 2,
      default: 32,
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
    motion: {
      type: "select",
      label: "Motion of your own icon",
      values: ["wiggle", "hop", "pop", "nudge", "spin"],
      default: "wiggle",
    },
  },
});
