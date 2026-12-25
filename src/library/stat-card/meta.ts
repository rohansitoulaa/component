import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Stat Card",
  description:
    "A number that counts up, the change since last time, and a small line graph that draws itself.",
  category: "Cards",
  tags: [
    "stat",
    "metric",
    "number",
    "kpi",
    "count up",
    "counter",
    "graph",
    "chart",
    "sparkline",
    "trend",
    "dashboard",
    "analytics",
  ],
  whenToUse: ["The few numbers at the top of a dashboard or report."],
  whenNotToUse: [
    "Reading exact values over time. Use a full chart with an axis.",
  ],
  notes: [
    "The line runs from its lowest to its highest value, so it shows the shape and not the size of the change.",
    "It counts once, when it is first seen. Later changes count from the old value.",
    "A number the server already put on screen stays still on load, so it never flashes or restarts. The line still draws.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
