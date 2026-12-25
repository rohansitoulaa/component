import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Undo Button",
  description:
    "Acts on the first press, then offers undo while a ring around the button runs down.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "undo",
    "timer",
    "archive",
    "delete",
    "ring",
    "revert",
    "restore",
    "accidental",
    "mistake",
    "take back",
    "recover",
  ],
  whenToUse: [
    "Archive, delete and send, where asking first would slow people down.",
    "Letting people take back an action they did by accident.",
  ],
  whenNotToUse: [
    "Actions that can't wait a few seconds to become final.",
    "Actions with no way back once started. Use Hold Button.",
  ],
  notes: [
    "onStart runs at once, so show the result there. onCommit runs when the time is up, or before that if the button is removed or the tab is closed.",
    "Browsers cancel normal requests when a tab closes, so send the one in onCommit with fetch and keepalive.",
    "Give each item its own button with a key. Reduced motion shows the seconds left in place of the ring.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
});
