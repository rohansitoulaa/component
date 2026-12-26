import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Sortable List",
  description:
    "Rows whose order decides something. Drag a row by its handle, or press the handle and choose where it goes.",
  category: "Data",
  tags: [
    "reorder",
    "drag and drop",
    "drag handle",
    "priority",
    "rank",
    "call order",
  ],
  whenToUse: [
    "Who is called first, which question comes first, what counts more.",
    "Up to about 100 rows.",
  ],
  whenNotToUse: [
    "Rows ordered by a date or a price. Use Table.",
    "Moving things from one group to another. Use Board.",
  ],
  notes: [
    "Say under the list what happens at its end, with after.",
    "Alt with the up and down arrows moves a row at once and stays on it. On a phone only the handle drags, so a finger anywhere else scrolls.",
    "onOrderChange may return a promise. The row is in its new place while it runs. Put the new order into items before it is done.",
    'Return { refused: "why" } when it isn\'t saved. The row goes back and says so.',
    "Let the promise fail only if no answer came. Then nobody knows, so the row stays and offers to ask the server with onCheck. After 20 seconds without an answer it says the same.",
    "Saves go out one after the other, so an older order never comes last.",
    "useMoving in the same file does this for several lists. Board uses it.",
    "Wilf and the others are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    numbered: { type: "switch", label: "Numbers", default: true },
    locked: { type: "switch", label: "The last one stays", default: false },
    server: {
      type: "select",
      label: "The server",
      values: ["saves it", "says no", "doesn’t answer"],
      default: "saves it",
    },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
