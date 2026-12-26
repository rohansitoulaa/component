import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Filter Bar",
  description:
    "A search and a few filters over a list. Each choice says how many it would show, and it all works without scripts.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "filter bar",
    "filters",
    "table filters",
    "faceted search",
    "facets",
    "list filters",
    "search and filter",
    "filter drawer",
    "filter with counts",
    "data table toolbar",
  ],
  whenToUse: [
    "Over a table or a long list that people come back to every day.",
  ],
  whenNotToUse: [
    "Two or three views of the same list. Use Tabs.",
    "Only a search. Use Search Field.",
  ],
  notes: [
    "It is a form that goes to an address, such as ?q=rye&kind=broken. Without scripts the filters are plain selects with a button.",
    "Without onChange a choice opens that address. With it nothing loads, and you put the values into the address yourself.",
    "onChange says whether somebody is typing. Replace the entry in the browser's history then, and add one for a choice, so Back does what people think.",
    "A choice that would show nothing stays, because one that disappears looks like a mistake.",
    "From 672 pixels of its own width the filters stand in a row. Below, they are in a drawer.",
    "The people and places are made up.",
  ],
  version: "1.0.3",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    counts: { type: "switch", label: "Counts are there", default: true },
    delay: {
      type: "slider",
      label: "Wait after a letter",
      min: 0,
      max: 1000,
      step: 50,
      default: 300,
      unit: "ms",
    },
  },
});
