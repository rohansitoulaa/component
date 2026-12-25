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
    "Labels stay on one line. Up to about 30 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    duration: {
      type: "slider",
      label: "Time to undo",
      min: 1000,
      max: 10000,
      step: 500,
      default: 5000,
      unit: "ms",
    },
    thickness: {
      type: "slider",
      label: "Ring",
      min: 1,
      max: 6,
      step: 0.5,
      default: 2,
      unit: "px",
    },
    resetAfter: {
      type: "slider",
      label: "Result stays",
      min: 500,
      max: 5000,
      step: 250,
      default: 1500,
      unit: "ms",
    },
  },
});
