import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Toggle Button",
  description: "Stays pressed until it is pressed again.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: ["toggle", "pressed", "toolbar", "filter", "format"],
  whenToUse: ["Formatting tools, filters and view options that are on or off."],
  whenNotToUse: [
    "Settings in a list. Use Switch.",
    "Choosing one of several. Use a radio group or tabs.",
  ],
  notes: [
    "Keep the label the same in both states. The pressed look and aria-pressed say which one it is.",
    "Labels stay on one line. Up to about 35 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
});
