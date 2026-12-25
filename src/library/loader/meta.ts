import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Loader",
  description:
    "A quiet spinner for a short wait: a turning ring, three dots or three bars. It only shows once the wait gets noticeable.",
  category: "Status",
  tags: [
    "loader",
    "loading",
    "loading spinner",
    "spinner",
    "loading dots",
    "loading animation",
    "wait",
    "busy",
    "throbber",
    "activity indicator",
  ],
  whenToUse: [
    "A spinner for the few seconds a search takes, when nobody knows what will come.",
    "A small part of a page that is being fetched again.",
  ],
  whenNotToUse: [
    "Content whose shape is known. Use Skeleton, so nothing moves when it comes.",
    "Work that can be counted. Use Progress Bar.",
    "A button that is busy. Button has loading for that.",
  ],
  notes: [
    "It takes its room from the start, so nothing moves when it shows after the delay.",
    "Say what is on its way in label. Screen readers hear it once, after the delay.",
    "With reduced motion the mark stays in place and slowly fades in and out.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    kind: {
      type: "select",
      label: "Mark",
      values: ["ring", "dots", "bars"],
      default: "ring",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    showLabel: { type: "switch", label: "Show the words", default: true },
  },
});
