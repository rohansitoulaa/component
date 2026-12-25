import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Switch",
  description:
    "Turns one setting on or off. The thumb slides across and the track fills.",
  category: "Buttons",
  subCategory: "Switch",
  tags: ["switch", "toggle", "setting", "form", "on off", "yes or no"],
  whenToUse: ["A setting that takes effect the moment it changes."],
  whenNotToUse: [
    "A choice that waits for a Save button. Use a checkbox.",
    "Picking between two named things, such as monthly and yearly.",
  ],
  notes: [
    "Give it a label: a label element pointing at its id, or aria-label.",
    "With a name set, a form receives on, or nothing when it is off, like a checkbox. It follows the form attribute and form reset too.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    duration: {
      type: "slider",
      label: "Travel time",
      min: 50,
      max: 1000,
      step: 50,
      default: 200,
      unit: "ms",
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
