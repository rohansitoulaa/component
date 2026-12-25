import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Floating Header",
  description:
    "A header for one long page. It shrinks to a small floating bar that says which part you are reading.",
  category: "Sections",
  subCategory: "Header",
  tags: [
    "header",
    "floating bar",
    "shrinking header",
    "scroll spy",
    "table of contents",
    "one page site",
    "pill navigation",
    "landing page",
    "software",
  ],
  whenToUse: [
    "One long page with three to six parts people jump between.",
    "When the page needs the height, but one button must stay in reach.",
  ],
  whenNotToUse: [
    "A site with several pages. Use Simple Header.",
    "A short page that fits in two screens.",
  ],
  notes: [
    "Give every part on the page the id you pass in sections. With none of them on the page, the bar stays whole.",
    "It keeps still while someone uses it: under a pressed finger, with the keyboard in it or with the list open.",
    "Tabbing and links stop clear of the bar, because it sets scroll-padding on the page.",
    "At the bottom of the screen it covers the last 80 pixels of the page. Leave that much room there.",
    "The business is made up.",
  ],
  version: "1.0.2",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    shrinkAfter: {
      type: "slider",
      label: "Shrinks after",
      min: 0,
      max: 200,
      step: 20,
      default: 40,
      unit: "px",
    },
    expandOnScrollUp: {
      type: "switch",
      label: "Whole again on the way up",
      default: true,
    },
    position: {
      type: "select",
      label: "Edge",
      values: ["top", "bottom"],
      default: "top",
    },
  },
});
