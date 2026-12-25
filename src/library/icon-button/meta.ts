import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Icon Button",
  description:
    "A square button that shows only an icon, and turns it into a spinner while work is running.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "basic",
    "plain",
    "icon",
    "toolbar",
    "loading",
    "spinner",
    "compact",
    "close",
    "dismiss",
  ],
  whenToUse: [
    "Toolbars, table rows and cards, where the icon is one people already know.",
  ],
  whenNotToUse: [
    "The main feature of a page. Give that a visible label.",
    "An icon people have to guess at.",
  ],
  notes: [
    "The label is required and becomes both the accessible name and the hover text.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    spin: { type: "switch", label: "Turn on hover", default: false },
    loading: { type: "switch", label: "Loading", default: false },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
