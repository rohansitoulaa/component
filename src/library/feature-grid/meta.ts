import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Feature Grid",
  description:
    "What people have seen at home and what it usually turns out to be, beside one tall photo.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "features",
    "services",
    "feature section",
    "symptoms",
    "problems and answers",
    "what we do",
    "local business",
  ],
  whenToUse: [
    "Services, told from the side of the person who needs them.",
    "Three to six things that belong together, with a price or a time for each.",
  ],
  whenNotToUse: [
    "Plans to compare. Use a table.",
    "Things that each need a picture of their own.",
  ],
  notes: [
    "Write titles the reader could say out loud, such as something they saw. Your trade's word for it can come after.",
    "With a link, the whole item can be clicked and the title is what screen readers hear.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  options: {
    columns: {
      type: "slider",
      label: "Side by side",
      min: 2,
      max: 3,
      step: 1,
      default: 2,
    },
    imageSide: {
      type: "select",
      label: "Photo side",
      values: ["start", "end"],
      default: "start",
    },
    prices: { type: "switch", label: "Prices", default: true },
  },
});
