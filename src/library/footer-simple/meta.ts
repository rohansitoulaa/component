import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Simple Footer",
  description:
    "The smallest footer: a name, a few links and one last line with the light switch for the whole page.",
  category: "Sections",
  subCategory: "Footer",
  tags: [
    "footer",
    "minimal footer",
    "small footer",
    "one line footer",
    "dark mode switch",
    "theme switch",
    "copyright",
    "software",
  ],
  whenToUse: [
    "A small site with three to six links to keep.",
    "A page that ended on its last section and needs only a full stop.",
  ],
  whenNotToUse: [
    "More than six links. Use a footer with columns.",
    "An address and opening hours people look for.",
  ],
  notes: [
    "Pass Theme Toggle in themeToggle, and store the choice yourself.",
    "The business is made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    switch: { type: "switch", label: "Light switch", default: true },
    align: {
      type: "select",
      label: "Last line",
      values: ["spread", "start"],
      default: "spread",
    },
    border: { type: "switch", label: "Line above", default: false },
  },
});
