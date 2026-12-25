import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Copy Button",
  description:
    "Copies a value, sends a tint across the button and draws a check in place of the icon.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["copy", "clipboard", "code", "check", "async", "paste"],
  whenToUse: [
    "Codes, links, keys and commands people paste somewhere else.",
    "Beside a code block or a read only field.",
  ],
  whenNotToUse: [
    "Short text people can read and type themselves.",
    "Secrets that should stay hidden, because the clipboard is open to other apps.",
  ],
  notes: [
    "Browsers allow copying only on https pages and localhost. Anywhere else the button says Failed.",
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    variant: {
      type: "select",
      label: "Look",
      values: ["outline", "ghost"],
      default: "outline",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md"],
      default: "md",
    },
    resetAfter: {
      type: "slider",
      label: "Result stays",
      min: 500,
      max: 5000,
      step: 250,
      default: 1500,
      unit: "ms",
    },
  },
});
