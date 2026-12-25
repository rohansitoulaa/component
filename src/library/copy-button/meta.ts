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
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
