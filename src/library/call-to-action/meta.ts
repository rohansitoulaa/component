import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Call to Action",
  description:
    "The last thing on a page before the footer: a moment people know, one thing to do and one for later.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "call to action",
    "cta",
    "closing section",
    "sign up section",
    "book now",
    "final section",
  ],
  whenToUse: [
    "The end of a page that has one thing to ask.",
    "Under the last argument, right above the footer.",
  ],
  whenNotToUse: [
    "People should just call. Use Contact Strip, which says who picks up.",
    "There is something to fill in. Use Contact Quote or Contact Booking.",
    "The page already ends in the same button a screen higher.",
  ],
  notes: [
    "Three layouts for three kinds of page: a line as large as the page is wide, a photo to the screen’s edge, or a dark panel.",
    "The title is a scene, not an order. The button says what happens.",
    "The second link is quieter on purpose. Two equal buttons make people stop.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    layout: {
      type: "select",
      label: "Layout",
      values: ["line", "photo", "panel"],
      default: "line",
    },
    quiet: { type: "switch", label: "Second link", default: true },
    description: { type: "switch", label: "Text", default: true },
  },
});
