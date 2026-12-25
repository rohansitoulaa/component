import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Liquid Switch",
  description:
    "The thumb pulls out into a drop as it crosses the track and rounds off when it lands.",
  category: "Buttons",
  subCategory: "Switch",
  tags: ["switch", "toggle", "liquid", "drop", "setting"],
  whenToUse: ["One or two settings that deserve a bit of charm."],
  whenNotToUse: ["Long settings lists. Use Switch, which is lighter to draw."],
  notes: [
    "Give it a label: a label element pointing at its id, or aria-label.",
    "With a name set it works in a form like a checkbox, reset included.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-25",
});
