import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Status Switch",
  description:
    "Says what it controls and whether it is on, in words. While a change saves, the thumb waits halfway.",
  category: "Buttons",
  subCategory: "Switch",
  tags: [
    "status",
    "live",
    "online offline",
    "availability",
    "pause a service",
    "saving",
    "setting",
    "on off",
  ],
  whenToUse: [
    "Something people must never leave off by accident: a shop, an inbox, a service that answers customers.",
  ],
  whenNotToUse: [
    "Ordinary settings in a list. Use Switch.",
    "Turning off something hard to undo. Ask first, with Inline Confirm Button.",
  ],
  notes: [
    "Return a promise from onCheckedChange. The switch moves when it resolves, and stays put with a message when it rejects.",
    "There is no time limit on saving. Reject the promise yourself when it takes too long.",
    "A form reset during a save waits for that save to end, then saves the starting state.",
    "The state shows as a word, a shape and a position, so it never depends on colour.",
    "With a name set, a form receives on, or nothing when it is off, like a checkbox.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    showState: { type: "switch", label: "Show the word", default: true },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
