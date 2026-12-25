import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Accordion",
  description:
    "Rows that open and close to show what is under them, one at a time or several. The browser's own page search finds words in the closed ones.",
  category: "Navigation",
  tags: [
    "accordion",
    "collapse",
    "collapsible",
    "expand and collapse",
    "disclosure",
    "show more",
    "details",
    "expandable rows",
    "fold",
  ],
  whenToUse: [
    "Long content in a panel, a form or a settings page, of which each person needs a part.",
    "Details that most people skip.",
  ],
  whenNotToUse: [
    "The questions on a website. Questions is that whole section, with its heading and its spacing.",
    "Something everybody has to read. Leave it open on the page.",
    "Parts that people go back and forth between. Use Tabs.",
  ],
  notes: [
    "It is the browser's own details element, so it works before scripts load.",
    "Searching the page opens the row with the word in it, in Chrome and Edge. Elsewhere it depends on the version.",
    "A link to an id inside a closed row opens it too, in the same browsers.",
    "It grows smoothly in Chrome and Edge. In Safari and Firefox it is there at once.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    multiple: { type: "switch", label: "Several at once", default: false },
    look: {
      type: "select",
      label: "Look",
      values: ["lines", "box"],
      default: "lines",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 100,
      max: 500,
      step: 20,
      default: 220,
      unit: "ms",
    },
  },
});
