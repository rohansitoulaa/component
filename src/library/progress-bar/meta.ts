import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Progress Bar",
  description:
    "A line that fills as work gets done, with the count beside it. While nobody knows how much there is, a short piece passes along it.",
  category: "Status",
  tags: [
    "progress bar",
    "progress indicator",
    "percentage",
    "percent",
    "completion",
    "loading bar",
    "indeterminate",
  ],
  whenToUse: [
    "Work of more than a few seconds that can be counted, such as sending files or an import.",
    "How much of something is used, such as storage.",
  ],
  whenNotToUse: [
    "Steps with names, such as an order on its way. Use Progress Card.",
    "Short waits. Use Loader.",
    "Something people drag. Use Slider.",
  ],
  notes: [
    "Leave value out while the total is unknown. Give it one later and the bar fills from there.",
    "The count can be any words: formatValue gets the value and the total.",
    "The percentage is rounded down, so 100% always means finished.",
    "Only show real counts.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    value: {
      type: "slider",
      label: "Done",
      min: 0,
      max: 48,
      step: 1,
      default: 31,
    },
    known: { type: "switch", label: "Total is known", default: true },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md"],
      default: "md",
    },
  },
});
