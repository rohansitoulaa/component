import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Line Chart",
  description:
    "One line over time, or two on the same days: this year on last year. Gaps stay gaps, and a week that isn't over yet is a ring of its own.",
  category: "Data",
  tags: [
    "line chart",
    "line graph",
    "trend",
    "time series",
    "analytics",
    "over time",
    "compare periods",
    "year over year",
  ],
  whenToUse: [
    "Is this autumn busier than the last? Two stretches at the same time of year.",
    "A figure over weeks or a whole year, where the way it goes matters more than each day.",
  ],
  whenNotToUse: [
    "Things without an order in time, or one stretch right before the other. Use Bar Chart.",
    "Three or more lines, or parts of a whole.",
    "One figure and its change. Use Stat Card.",
  ],
  notes: [
    "summary says in a sentence what the chart shows. If there is no such sentence, a table does more.",
    "A value of null is a figure that couldn't be had. It breaks the line and is never drawn as a zero. A line that ends early hasn't come that far yet.",
    "The first line is what it is about: thicker, on top, and the one that partialFrom belongs to.",
    "The arrow keys go from point to point, a finger or the mouse does the same, and every value is also in the table under it.",
    "Both lines share one scale. Calls and pounds are two charts.",
    "Give percent as 47 and not as 0.47: format only writes the first figure of the sentence.",
    "It is complete in the server's HTML. Without scripts the lines, the names and the table are all there.",
    "The calls in the demo are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    compare: { type: "switch", label: "Last autumn", default: true },
    soFar: { type: "switch", label: "This week so far", default: true },
    remark: { type: "switch", label: "Remark", default: true },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
