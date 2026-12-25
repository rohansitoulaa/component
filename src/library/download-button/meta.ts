import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Download Button",
  description:
    "Fills as the file arrives, switching the label colour exactly where the fill passes, then draws a check.",
  category: "Buttons",
  subCategory: "Animated",
  tags: ["download", "progress", "file", "export", "async"],
  whenToUse: ["Files big enough that people wait: exports, reports, video."],
  whenNotToUse: [
    "Small files that arrive at once. Use a link with the download attribute.",
    "Work with no measurable progress. Use Button and its loading state.",
  ],
  notes: [
    "You do the download and report how much has arrived, so it works with any request or export job.",
    "Pass the signal to fetch, so the download stops if the button leaves the page.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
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
    resetAfter: {
      type: "slider",
      label: "Result stays",
      min: 500,
      max: 6000,
      step: 250,
      default: 2000,
      unit: "ms",
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
