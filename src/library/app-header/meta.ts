import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "App Header",
  description:
    "The top of a page in an app: where you are, a search that opens with Ctrl K, your account, and under it the title.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "app header",
    "dashboard header",
    "admin header",
    "page header",
    "page title",
    "top bar",
    "topbar",
    "app bar",
    "account menu",
    "user menu",
  ],
  whenToUse: [
    "Every page of an app or a dashboard, alone or beside App Sidebar.",
  ],
  whenNotToUse: ["A website. Use one of the headers."],
  notes: [
    "It gives back two elements, the bar and the title under it, so the bar can stay while the title scrolls away. Put it straight into the element that holds the page.",
    "Ctrl K opens the search on the whole page, so use one per page.",
    "Beside App Sidebar, turn off its phoneBar and pass AppSidebarButton as start. Then a phone has one bar.",
    "status is for something about the whole app, such as a lost connection. It scrolls away with the title.",
    "getSearchHref gives the search a last line that leads to a page with everything, for what the browser doesn't have. onSearch does the same without an address, for names that shouldn’t stand in one.",
    "The people and places are made up.",
  ],
  version: "1.3.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    sticky: { type: "switch", label: "Bar stays", default: true },
    searchItems: { type: "switch", label: "Search", default: true },
    actions: { type: "switch", label: "Buttons", default: true },
    status: { type: "switch", label: "No connection", default: false },
  },
});
