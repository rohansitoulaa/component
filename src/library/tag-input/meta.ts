import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tag Input",
  description:
    "Type something and press Enter to turn it into a springy chip. Backspace takes the last one away.",
  category: "Inputs",
  tags: [
    "tags",
    "chips",
    "keywords",
    "labels",
    "multiple values",
    "list of emails",
    "recipients",
    "skills",
    "categories",
    "tokens",
    "form",
  ],
  whenToUse: [
    "Lists people make up themselves, such as keywords, skills or email addresses.",
  ],
  whenNotToUse: [
    "Picking from a known list. Use Choice Chips for short answers, or Checkbox for each choice.",
    "One value. Use Text Field.",
  ],
  notes: [
    "Enter, a comma or leaving the field adds what was typed. A pasted list is split at commas, tabs and new lines.",
    "The same item is added once. Capital letters make no difference.",
    "With a name set, a form gets every item under that name. Read them with formData.getAll(name).",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    maxTags: {
      type: "slider",
      label: "Most items",
      min: 3,
      max: 10,
      step: 1,
      default: 6,
    },
  },
});
