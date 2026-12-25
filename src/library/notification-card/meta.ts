import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Notification Card",
  description:
    "Messages in a small stack. Hover or tap to spread them out, and swipe one away when it is read.",
  category: "Cards",
  tags: [
    "notifications",
    "messages",
    "alerts",
    "inbox",
    "stack",
    "updates",
    "activity",
    "dismiss",
    "swipe away",
    "clear all",
  ],
  whenToUse: [
    "News that waits for people on a dashboard or home screen, and can be thrown out.",
  ],
  whenNotToUse: [
    "Turning notifications on or off. Use the Bell Toggle.",
    "Things that must be answered. They are too easy to swipe away.",
  ],
  notes: [
    "The parent keeps the messages. Take the ids from onDismiss out of items.",
    "Spread out, they lie over what comes below, so nothing on the page moves.",
    "A swipe leaves either way. A flick is enough, and the button on each message does the same.",
    "More than limit stay back and come up as others go.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    limit: {
      type: "slider",
      label: "Most at once",
      min: 1,
      max: 5,
      step: 1,
      default: 4,
    },
    peek: {
      type: "slider",
      label: "Stack offset",
      min: 4,
      max: 16,
      step: 1,
      default: 10,
      unit: "px",
    },
  },
});
