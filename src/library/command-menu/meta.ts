import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Command Menu",
  description:
    "Ctrl K opens a search over every page and action. Results change with each letter, and the last picks come first.",
  category: "Popups",
  tags: [
    "command menu",
    "command palette",
    "cmd k",
    "ctrl k",
    "command k",
    "quick search",
    "quick actions",
    "spotlight",
    "launcher",
    "keyboard shortcuts",
    "jump to a page",
  ],
  whenToUse: [
    "An app people use every day, with more pages and actions than fit on screen.",
  ],
  whenNotToUse: [
    "A small site. A header does it.",
    "A page of results with filters. This shows a few, and getSearchHref leads to that page.",
    "The only way to reach something. Many people never press Ctrl K.",
  ],
  notes: [
    "It takes Cmd on a Mac. Use one per page, or they all open.",
    "keywords find an item by words that aren't in its label, such as “logout” for “Sign out”.",
    "Opened with the keys it is there at once, because people do that all day.",
    "getSearchHref adds a last line that takes the words to a page that can search everything. onSearch gives it the words without an address, for names that shouldn’t stand in one.",
    "findItems asks a server while somebody types. Give back a few of each kind, with a group, and pass the signal on to fetch. An old answer never takes the place of a newer one, and what was found isn’t kept among the last picks.",
    "Without recentKey the last picks are forgotten when the page is reloaded.",
  ],
  version: "1.3.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    recent: {
      type: "slider",
      label: "Last picks",
      min: 0,
      max: 5,
      step: 1,
      default: 3,
    },
    speed: {
      type: "slider",
      label: "Speed after a click",
      min: 80,
      max: 400,
      step: 10,
      default: 150,
      unit: "ms",
    },
  },
});
