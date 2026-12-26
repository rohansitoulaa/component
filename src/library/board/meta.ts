import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Board",
  description:
    "Jobs in the columns they are really in. Drag a card, or press Move and choose the column. On a phone one column at a time.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "board",
    "kanban",
    "kanban board",
    "pipeline",
    "crm",
    "deals",
    "job board",
    "trello",
    "stages",
    "drag and drop cards",
  ],
  whenToUse: [
    "Work that goes through the same few steps, moved on by people: jobs, sales, repairs.",
  ],
  whenNotToUse: [
    "The order inside one list. Use Sortable List.",
    "Figures to compare or sort. Use Table.",
    "Steps that nobody moves by hand. Use History.",
  ],
  notes: [
    "Everything that can be dragged also goes by Move, with a thumb or by key. Alt with the up and down arrows on Move takes a card up or down.",
    "On a phone a finger scrolls. Holding a card for a third of a second lifts it.",
    "onMove may return a promise. The card is in its new column while it runs. Put the new state into cards before it is done.",
    'Return { refused: "There’s no date yet." } and the card goes back with that reason. Without a reason it offers to try again.',
    "Let the promise fail only if no answer came. Then nobody knows, so the card stays and offers to ask the server with onCheck. After 20 seconds without an answer it says the same.",
    "If a move sends something to somebody, say it with effect. It stands over the column before the card is let go, and in the menu.",
    "New cards may arrive while one is held. If somebody else moves the one you hold, it is let go of and says where it is.",
    "Give it a height and each column scrolls by itself. Without one the page scrolls.",
    "Load 50 at a time with hasMore and onMore, and give the column its count. A card keeps its object until something in it changes.",
    "Without scripts all columns are there, and nothing can be moved.",
    "The sweeps and their customers are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    order: {
      type: "select",
      label: "Order",
      values: ["free", "fixed"],
      default: "free",
    },
    server: {
      type: "select",
      label: "The server",
      values: ["answers", "says no", "doesn’t answer"],
      default: "answers",
    },
    others: { type: "switch", label: "Wilf moved one", default: false },
    many: { type: "switch", label: "200 in Swept", default: false },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
