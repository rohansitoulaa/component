import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "History",
  description:
    "What happened to one thing, the oldest first, with a field at the end. What you add stands there before the server knows it.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "history",
    "activity feed",
    "activity log",
    "audit log",
    "comments",
    "comment thread",
    "conversation",
    "ticket history",
    "replies",
    "notes on a record",
  ],
  whenToUse: [
    "The page of one order, note, customer or ticket, where people tell each other what happened.",
  ],
  whenNotToUse: [
    "Many things at once, each with a state of its own. Use Inbox List or Table.",
  ],
  notes: [
    "onAdd gives back a promise. The words stand there at once, and stay with a button to send them again if it fails.",
    "onAdd also gets an id, the same one when the words are sent again. No answer can mean that they did arrive, so let the server keep it and write nothing twice.",
    "Give back the saved entry from onAdd and it takes its place, with its time and name.",
    "The days and times are words, as you want them read. Work them out on the server in one time zone, so they are the same in the browser.",
    "Ctrl and Enter sends, too. Enter alone starts a new line.",
    "With an action the field also works before the scripts arrive.",
    "The people and places are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    many: { type: "switch", label: "A long one", default: false },
    fails: { type: "switch", label: "Sending fails", default: false },
    closed: { type: "switch", label: "Nobody may write", default: false },
  },
});
