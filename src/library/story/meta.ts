import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Story",
  description:
    "A few paragraphs beside one tall photo, set to be read. The heading is where the story starts.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "story",
    "about us",
    "about page",
    "who we are",
    "company history",
    "founder",
    "text and image",
    "trades",
  ],
  whenToUse: [
    "The page where somebody says who they are.",
    "Text worth reading, with one picture that belongs to it.",
  ],
  whenNotToUse: [
    "People with photos of their own. Use Team Grid.",
    "Several short points. Use Feature Grid.",
  ],
  notes: [
    "Start with a sentence only this business could write.",
    "Below 768 pixels the photo is 4:3 and stands between the heading and the text.",
    "The business and people are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    imageSide: {
      type: "select",
      label: "Photo",
      values: ["end", "start"],
      default: "end",
    },
    list: { type: "switch", label: "People", default: true },
    lead: { type: "switch", label: "Larger first paragraph", default: false },
  },
});
