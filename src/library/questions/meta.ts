import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Questions",
  description:
    "What people ask before they ring, with each answer one tap away. The first one is open.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "questions",
    "faq",
    "frequently asked questions",
    "accordion",
    "questions and answers",
    "collapsible",
    "help",
    "trades",
  ],
  whenToUse: [
    "Two to eight questions that people really ask.",
    "Just before the phone number or the form.",
  ],
  whenNotToUse: [
    "Something everyone has to read. Put it on the page.",
    "A whole help centre.",
  ],
  notes: [
    "It works without JavaScript, and the browser's own search opens the right answer.",
    "Several answers can be open at once.",
    "An answer can hold a link.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    firstOpen: { type: "switch", label: "First one open", default: true },
    tone: {
      type: "select",
      label: "Ground",
      values: ["plain", "muted"],
      default: "plain",
    },
  },
});
