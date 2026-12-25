import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Animated Icon Button",
  description:
    "Ten icons that each act out what they do: a bin lifts its lid, a letter drops into the tray, a plane flies off and lands.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "icon",
    "animated icon",
    "icon set",
    "mail",
    "inbox",
    "gear",
    "search",
    "toolbar",
    "own icon",
  ],
  whenToUse: [
    "Toolbars and row actions, where a small movement confirms what the icon means.",
  ],
  whenNotToUse: [
    "A long list with the same icon on every row. The movement follows the pointer down the page.",
    "Work that takes a moment. Icon Button has a loading state.",
  ],
  notes: [
    "Pass your own svg as children and pick a motion for it. The whole icon moves as one piece.",
    "Reduced motion keeps the icons still. The hover colour stays.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    motion: {
      type: "select",
      label: "Motion of your own icon",
      values: ["wiggle", "hop", "pop", "nudge", "spin"],
      default: "wiggle",
    },
    variant: {
      type: "select",
      label: "Look",
      values: ["ghost", "outline", "primary", "destructive"],
      default: "ghost",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
