import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Headline Hero",
  description:
    "The visitor's problem in the largest type on the page, the way to reach you, and a wide photo the fold cuts.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "hero",
    "big headline",
    "landing page",
    "typography",
    "above the fold",
    "call to action",
    "local business",
  ],
  whenToUse: [
    "The top of a page for people who arrive with a problem and want to know who fixes it.",
  ],
  whenNotToUse: [
    "Something people have to see before they want it. Lead with the picture.",
    "A page inside an app.",
  ],
  notes: [
    "Write the reader's problem, not the company's name.",
    "Join words with no-break spaces to keep them on one line, so the headline breaks where a voice would.",
    "Load the photo at once, with fetchPriority set to high. It is the largest thing on the first screen.",
    "Move the crop with object-position on the image.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  height: "screen",
  options: {
    size: {
      type: "select",
      label: "Headline",
      values: ["large", "larger"],
      default: "large",
    },
    photoShape: {
      type: "select",
      label: "Photo shape",
      values: ["21:9", "16:9"],
      default: "21:9",
    },
    photo: { type: "switch", label: "Photo", default: true },
  },
});
