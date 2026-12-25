import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Wordmark Footer",
  description:
    "The name as wide as the page, with a roof that draws itself over the letters when you reach the end.",
  category: "Sections",
  subCategory: "Footer",
  tags: [
    "footer",
    "big name",
    "giant text",
    "wordmark",
    "brand",
    "end of page",
    "contact details",
    "local business",
  ],
  whenToUse: [
    "A business with a short name and a handful of facts, as the last thing on every page.",
  ],
  whenNotToUse: [
    "A name longer than 16 letters. It ends up smaller than a headline.",
    "A site with many pages to list.",
  ],
  notes: [
    "Draw your own line: it is one SVG path over a field of 1280 by 160. Let it follow the tall and short letters of the name.",
    "The big name is decoration. The full name above it is the text people and search engines read.",
    "Nothing should come after it. The end of the page is what cuts the letters.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  options: {
    line: {
      type: "select",
      label: "Line",
      values: ["roof", "none"],
      default: "roof",
    },
    crop: {
      type: "slider",
      label: "Cut off below",
      min: 0,
      max: 20,
      step: 1,
      default: 8,
      unit: "%",
    },
    tone: {
      type: "select",
      label: "Ground",
      values: ["dark", "plain"],
      default: "dark",
    },
  },
});
