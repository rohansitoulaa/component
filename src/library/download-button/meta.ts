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
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
});
