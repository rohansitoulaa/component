import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Stats Row",
  description:
    "Three or four figures of one week or month, each with its change. The first gets the most room, and you say whether up is good.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "stats row",
    "stats section",
    "kpi row",
    "key figures",
    "dashboard stats",
    "metrics row",
    "overview",
    "numbers",
  ],
  whenToUse: ["The top of a dashboard or a report, before the details."],
  whenNotToUse: [
    "One figure. Use Stat Card.",
    "Figures to compare line by line. Use Table.",
  ],
  notes: [
    "goodWhen says for each figure whether going up is good or bad news. It decides the colour of the arrow, never the number.",
    "Give the first figure its data, so its room is used for a line.",
    "Changing the items counts from the old values to the new ones. Keep the titles the same for that.",
    "With a duration of 0 the figures are there at once, for a page people open many times a day.",
    "It follows its own width, so it also fits beside App Sidebar.",
    "The figures are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    lead: { type: "switch", label: "First one larger", default: true },
    items: {
      type: "slider",
      label: "Figures",
      min: 3,
      max: 4,
      step: 1,
      default: 4,
    },
    loading: { type: "switch", label: "Loading", default: false },
    error: { type: "switch", label: "Failed", default: false },
    duration: {
      type: "slider",
      label: "Counting",
      min: 200,
      max: 2000,
      step: 100,
      default: 900,
      unit: "ms",
    },
  },
});
