import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Table",
  description:
    "Rows and columns that can be sorted and chosen, with an action on each row. The first column stays in view while the rest scrolls sideways.",
  category: "Data",
  tags: [
    "table",
    "data table",
    "data grid",
    "datagrid",
    "sortable table",
    "sort columns",
    "select rows",
    "rows and columns",
    "spreadsheet",
    "admin list",
    "row actions",
    "sticky header",
  ],
  whenToUse: [
    "Things of the same kind that people compare, sort or work through, such as invoices, orders or customers.",
    "Up to a few hundred rows at once. Above that, show them in pages, with Pagination.",
  ],
  whenNotToUse: [
    "A few facts about one thing. Use a plain list.",
    "Things people pick by how they look. Use cards.",
  ],
  notes: [
    "On a phone it scrolls sideways and holds the first column, so figures stay under each other and the headers still sort. Rows turned into cards lose both.",
    "Set numeric on figures: they line up on the right, and the first click puts the largest on top.",
    "Rows without a value come last, whichever way it is sorted.",
    "When the server sorts, set sortRows to false and use sort with onSortChange.",
    "Give every column a width when it loads its rows, and nothing moves when they come.",
    "Loading again keeps the rows and dims them. Only the first time shows grey ones.",
    "chosenActions puts buttons into the header row while rows are chosen. Two short ones fit on a phone, and it scrolls sideways with more.",
    "Hold Shift to choose everything between two rows.",
    "A chosen row that leaves `rows` stays chosen, because it may be on another page. If it can be gone for good, take its id out of `selected`, as the example does.",
    "It has the name of shadcn's own table and takes its place when installed.",
  ],
  version: "1.2.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    state: {
      type: "select",
      label: "State",
      values: ["ready", "loading", "empty", "error"],
      default: "ready",
    },
    density: {
      type: "select",
      label: "Rows",
      values: ["comfortable", "compact"],
      default: "comfortable",
    },
  },
});
