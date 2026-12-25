import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Search Field",
  description:
    "A search icon that opens out into a field, with a button to clear it and a keyboard shortcut.",
  category: "Inputs",
  tags: [
    "search",
    "search bar",
    "search box",
    "find",
    "filter",
    "magnifying glass",
    "expand",
    "shortcut",
    "command k",
    "header",
  ],
  whenToUse: [
    "Headers and toolbars, where search needs little room until someone uses it.",
    "Filtering a list while people type.",
  ],
  whenNotToUse: [
    "Pages that are all about searching. Set collapsible to false there.",
  ],
  notes: [
    "It opens to the width of its container. Set that with className.",
    "It closes when it's left empty. Escape clears it first, then closes it.",
    "It shows no results by itself. Listen to onChange, or put it in a form with role search.",
    "Use a shortcut on one field per page.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    collapsible: { type: "switch", label: "Start as an icon", default: true },
  },
});
