import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Bar Chart",
  description:
    "Upright bars from zero, for up to about sixty days or things in order. One part can be compared with the one before it.",
  category: "Data",
  tags: [
    "bar chart",
    "column chart",
    "chart",
    "graph",
    "histogram",
    "analytics",
    "per day",
    "data visualization",
  ],
  whenToUse: [
    "Is it getting more or less? Ten to sixty numbers in a row that belong together.",
  ],
  whenNotToUse: [
    "One figure and its change. Use Stat Card.",
    "Exact values to look up. Use Table.",
    "Parts of a whole, or values below zero.",
  ],
  notes: [
    "summary says in a sentence what the chart shows. If there is no such sentence, a table does more.",
    "A value of null is a figure that couldn't be had. It leaves a gap and is never drawn as a zero.",
    "The arrow keys go from bar to bar, a tap or the mouse does the same, and every value is also in the table under it.",
    "It is complete in the server's HTML. Without scripts the bars, the lines and the table are all there.",
    "Give the two parts names when compareFrom is set, so nobody has to guess what the quieter bars are.",
    "The notes in the demo are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    bars: {
      type: "slider",
      label: "Bars",
      min: 7,
      max: 30,
      step: 1,
      default: 14,
    },
    compare: { type: "switch", label: "Compare", default: true },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
