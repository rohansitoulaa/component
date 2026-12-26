import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Inbox List",
  description:
    "What came in, with what nobody has dealt with on yellow paper. “Got it” takes the paper away, and no row moves.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "inbox",
    "inbox list",
    "unread list",
    "unread messages",
    "notifications list",
    "notification center",
    "mark as read",
    "message list",
    "handover",
    "task inbox",
  ],
  whenToUse: [
    "The first page of an app, when people come to work through what is new.",
    "A list of messages, notes, orders or calls on a phone.",
  ],
  whenNotToUse: [
    "Rows to sort, compare or choose many of. Use Table.",
    "One message after something happened. Use Toast.",
  ],
  notes: [
    "onRead may return a promise. The row changes at once, and gets its paper back with errorText if the promise fails.",
    "Does nobody keep who read what? Leave out isRead and onRead. No row is yellow, bold or “Not read” then.",
    "Keep the order the page was opened with. If read rows sink to the end, the next one jumps away under the finger.",
    "Paper is for what nobody has dealt with, and only that. An unread title is also bold, and screen readers hear unreadLabel, so it is never the colour alone.",
    "The title is the link and not the whole row, because there are buttons in it.",
    "Once a row is read, give its detail the time, such as “You read it at 05:56.” Keep that to one line, and nothing moves.",
    "One lead can have a firstAction, such as ringing somebody. It is the strong button then, and “Got it” stands beside it.",
    "keys adds J, K, Enter and E. They only work while the focus is in the list, so they never get in the way of typing or a screen reader. keysText says so under the list.",
    "The people and places are made up.",
  ],
  version: "1.2.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    look: {
      type: "select",
      label: "Look",
      values: ["paper", "dot"],
      default: "paper",
    },
    lead: { type: "switch", label: "One can’t wait", default: true },
    follow: { type: "switch", label: "Newest answer", default: true },
    fails: { type: "switch", label: "Saving fails", default: false },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
