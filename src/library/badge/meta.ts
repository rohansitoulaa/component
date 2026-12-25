import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Badge",
  description:
    "One to three words for the state of something, such as Paid or A day late. Each tone has a mark as well as a colour.",
  category: "Data",
  tags: [
    "badge",
    "status pill",
    "status badge",
    "status label",
    "tag",
    "label",
    "pill",
    "state",
    "chip",
  ],
  whenToUse: [
    "The state of a row or a record, when people look for the ones that differ.",
  ],
  whenNotToUse: [
    "Something to press. Use Choice Chips or a button.",
    "Something that changes when pressed. Use Status Switch.",
    "Every row of a list, when it says the same on most of them.",
    "A message with a reason. Use Alert.",
  ],
  notes: [
    "The words carry the state. The colour and the mark only support them.",
    "It stays on one line. A longer text is cut short, so keep it to three words.",
    "The amber of warning is made from the theme's destructive colour. Firefox before 128 shows the text colour instead.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md"],
      default: "md",
    },
  },
});
