import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Pagination",
  description:
    "Links to the pages of a long list: first, last and those around the open one. On a phone it says which page of how many.",
  category: "Navigation",
  tags: [
    "pagination",
    "pager",
    "page numbers",
    "next and previous",
    "paging",
    "page links",
    "long list",
    "table pages",
    "results pages",
  ],
  whenToUse: [
    "Lists that people come back to, such as orders or search results, where page 7 has to stay page 7.",
    "Below a Table with more rows than fit on a screen or two.",
  ],
  whenNotToUse: [
    "A feed that people only skim. Load more at the end of it.",
    "The steps of a form. Those have an order and names.",
  ],
  notes: [
    "Every page is a real link, so it works before scripts load, opens in a new tab and can be found by search engines.",
    "The row of numbers is always equally long, so Next stays under the mouse.",
    "With onPageChange it doesn't leave the page. Without it the browser follows the link.",
    "It switches to the short form when its own box gets narrow, not the screen.",
  ],
  version: "1.0.2",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    pages: {
      type: "slider",
      label: "Pages",
      min: 2,
      max: 40,
      step: 1,
      default: 12,
    },
    siblings: {
      type: "select",
      label: "On each side",
      values: ["1", "2"],
      default: "1",
    },
  },
});
