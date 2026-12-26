import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Side by Side",
  description:
    "Two or three things compared, only where they differ. What is the same in all of them is folded away.",
  category: "Data",
  tags: [
    "compare",
    "comparison",
    "comparison table",
    "versus",
    "differences",
    "compare plans",
    "compare products",
    "shortlist",
  ],
  whenToUse: [
    "A choice between two or three houses, plans or products.",
    "Something to send to the others who decide.",
  ],
  whenNotToUse: [
    "More than three things. Let people pick three first.",
    "Many things with the same columns. Use Table.",
  ],
  notes: [
    "On a phone, or in any narrow box, each row turns into its own short list with every name in it, so all of them are in view and nothing scrolls sideways.",
    "Text and numbers are compared by themselves. For anything else, say `same` on the row.",
    "With `removeHref` taking one out also works without scripts.",
    "It adds nothing up. Give it prices already written out.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    count: {
      type: "slider",
      label: "Things",
      min: 1,
      max: 3,
      step: 1,
      default: 2,
    },
    pictures: { type: "switch", label: "Pictures", default: true },
  },
});
