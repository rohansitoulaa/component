import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Column Footer",
  description:
    "Many links sorted by where the reader is: before buying, waiting for it, using it, or holding the pieces.",
  category: "Sections",
  subCategory: "Footer",
  tags: [
    "footer",
    "sitemap",
    "link columns",
    "many links",
    "address",
    "legal links",
    "shop",
    "help links",
  ],
  whenToUse: ["A shop or a site with more pages than its header can hold."],
  whenNotToUse: ["Five links or fewer. They fit on one line."],
  notes: [
    "Name the columns after moments in the reader's day, not after departments.",
    "Everything is open on a phone too, in two columns.",
    "Set external on a link to another site. Screen readers then hear where it goes.",
    "The business and the address are made up.",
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
      max: 4,
      step: 1,
      default: 4,
    },
    tone: {
      type: "select",
      label: "Ground",
      values: ["muted", "dark", "plain"],
      default: "muted",
    },
    showAddress: { type: "switch", label: "Address", default: true },
  },
});
