import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Bell Toggle",
  description:
    "The bell swings and its clapper strikes while the pill reshapes around a new label.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: [
    "bell",
    "notify",
    "subscribe",
    "follow",
    "ring",
    "notification",
    "alert",
    "reminder",
  ],
  whenToUse: [
    "Subscribing to updates about one thing: a restock, a channel, an event.",
  ],
  whenNotToUse: ["A list of notification settings. Use Switch."],
  notes: [
    "The label changes with the state, so there is no aria-pressed. A screen reader hears the new label instead.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
