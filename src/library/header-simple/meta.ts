import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Simple Header",
  description:
    "A bar for a business people ring. The phone number is the button, and the hours say whether anyone will answer.",
  category: "Sections",
  subCategory: "Header",
  tags: [
    "header",
    "navbar",
    "navigation bar",
    "site header",
    "sticky header",
    "phone number",
    "opening hours",
    "tradesman",
    "local business",
  ],
  whenToUse: [
    "A trade or local business with a few pages, where a phone call is what the site is for.",
  ],
  whenNotToUse: [
    "A shop or a site with many pages. The links have one level.",
    "A business nobody rings.",
  ],
  notes: [
    "The copy button shows only with a mouse. On a phone or tablet a tap rings.",
    "Pass hoursLabel from the server or after the page has loaded, so both agree on the time.",
    "Links that don't fit in the bar move into the menu, whatever the screen.",
    "Put it straight inside the page's own wrapper. A sticky bar only sticks as long as its parent is on screen.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  height: "screen",
  options: {
    sticky: { type: "switch", label: "Stays at the top", default: true },
    linksAlign: {
      type: "select",
      label: "Links",
      values: ["start", "end"],
      default: "start",
    },
    showHours: { type: "switch", label: "Opening hours", default: true },
  },
});
