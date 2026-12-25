import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Text Area",
  description:
    "Several lines of text in a box that grows as you type. It can count the characters.",
  category: "Inputs",
  tags: [
    "textarea",
    "multiline",
    "message",
    "comment",
    "bio",
    "notes",
    "auto grow",
    "resize",
    "character count",
    "long text",
    "form",
  ],
  whenToUse: [
    "Messages, comments and descriptions, where nobody knows how much people will write.",
    "Text with a length limit people should see coming.",
  ],
  whenNotToUse: [
    "Answers that fit on one line. Use Text Field.",
    "Text with bold, links or pictures. That needs an editor.",
  ],
  notes: [
    "maxLength stops typing at the limit and cuts off a longer paste, as every browser does.",
    "It grows by itself in browsers with field-sizing and is measured with JavaScript in the others.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    showCount: { type: "switch", label: "Character count", default: true },
    minRows: {
      type: "slider",
      label: "Lines when empty",
      min: 1,
      max: 6,
      step: 1,
      default: 2,
    },
    maxRows: {
      type: "slider",
      label: "Lines before it scrolls",
      min: 6,
      max: 12,
      step: 1,
      default: 6,
    },
  },
});
