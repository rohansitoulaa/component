import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Empty State",
  description:
    "Takes the place of a list that has nothing in it yet. It says what goes here and gives the one next step.",
  category: "Status",
  tags: [
    "empty state",
    "no data",
    "no results",
    "nothing here",
    "blank slate",
    "zero state",
    "empty list",
    "first use",
    "onboarding",
  ],
  whenToUse: [
    "A page, a card or a table before the first thing is in it.",
    "A search that finds nothing, with a way to change it.",
  ],
  whenNotToUse: [
    "Something that failed to load. Say so, with a way to try again.",
    "Something still on its way. Use Skeleton or Loader.",
  ],
  notes: [
    "Say what to do, not what is missing: Add the first plant, instead of No plants found.",
    "Keep it to one action.",
    "The picture is hidden from screen readers, so nothing should depend on it.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "lg"],
      default: "lg",
    },
    framed: { type: "switch", label: "Line around it", default: true },
  },
});
