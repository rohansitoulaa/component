import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Checkbox",
  description:
    "The box fills and the tick draws itself. It can cross out its label, and show a mixed state for a partly ticked list.",
  category: "Inputs",
  tags: [
    "checkbox",
    "tick",
    "check mark",
    "tick box",
    "to-do",
    "todo list",
    "to-do list",
    "task done",
    "strikethrough",
    "select all",
    "accept terms",
    "yes or no",
    "form",
  ],
  whenToUse: [
    "Yes or no answers that wait for a Save or Submit button.",
    "Picking several things from a list, or ticking off tasks.",
  ],
  whenNotToUse: [
    "A setting that takes effect at once. Use Switch.",
    "One choice out of a few. Use Radio Group.",
  ],
  notes: [
    "indeterminate only changes how the box looks and how screen readers say it. The form still gets the ticked state.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    strikeThrough: {
      type: "switch",
      label: "Cross out when ticked",
      default: true,
    },
  },
});
