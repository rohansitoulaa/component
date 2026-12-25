import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Radio Group",
  description:
    "One choice out of a few, all on show. The dot springs across to the option you choose.",
  category: "Inputs",
  tags: [
    "radio",
    "radio button",
    "single choice",
    "pick one option",
    "multiple choice question",
    "delivery",
    "survey",
    "form",
  ],
  whenToUse: [
    "Two to about five choices people should compare before they pick.",
    "Choices that need a line of explanation each.",
  ],
  whenNotToUse: [
    "More than one answer. Use Checkbox.",
    "Long lists. Use Select.",
  ],
  notes: [
    "Real radio inputs, so arrow keys, forms, required and reset work as people expect.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    orientation: {
      type: "select",
      label: "Direction",
      values: ["vertical", "horizontal"],
      default: "vertical",
    },
  },
});
