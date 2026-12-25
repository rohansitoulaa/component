import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Split Hero",
  description:
    "A headline beside one thing you sell. The photo runs off the edge of the screen, and a plate at its foot gives the name and the price.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "hero",
    "split screen",
    "two columns",
    "product photo",
    "price tag",
    "shop",
    "landing page",
    "above the fold",
    "call to action",
  ],
  whenToUse: [
    "The top of a shop or a maker's page, where one good photo of the product does most of the work.",
  ],
  whenNotToUse: [
    "A photo that needs its full width to make sense. On a phone it is cut to 4:5 or 4:3.",
    "Several products at once. Show one and link to the rest.",
  ],
  notes: [
    "The photo starts at the top of the section, so put it straight under the header.",
    "Move the crop with object-position on the image, and keep the left corner at its foot calm: the plate stands there.",
    "Load the photo at once, with fetchPriority set to high. It is the largest thing on the first screen.",
    "The pots in the demo are by Tom Crew, on Unsplash. A real shop shows its own.",
    "The business, people and prices are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    imageSide: {
      type: "select",
      label: "Photo side",
      values: ["end", "start"],
      default: "end",
    },
    phoneShape: {
      type: "select",
      label: "Photo on phones",
      values: ["4:5", "4:3"],
      default: "4:5",
    },
    bleed: { type: "switch", label: "Runs off the screen", default: true },
    tag: { type: "switch", label: "Name and price", default: true },
  },
});
