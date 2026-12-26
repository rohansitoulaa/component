import type { App } from "./app-type";

/* What the app is called, which pages it has, and the way a row goes through
   it. The sentences are in lib/texts.ts. */

export const app: App = {
  name: "Leftnote",
  place: "Alder Street",
  timeZone: "America/Los_Angeles",
  dayStartsAt: "12:00",
  listPath: "/notes",
  menu: {
    items: [
      {
        label: "Last night",
        href: "/today",
        icon: "night",
        inBar: true,
        count: { of: "today", label: "not read" },
      },
      { label: "All notes", href: "/notes", icon: "list", inBar: true },
      {
        // Not a page of its own. A view of the list is only an address.
        label: "To fix",
        href: "/notes?kind=broken&status=open",
        icon: "fix",
        inBar: true,
        count: { of: "still", label: "open" },
      },
      { label: "Who’s on", href: "/people", icon: "people" },
      { label: "The week", href: "/week", icon: "week", right: "see-week" },
    ],
    endItems: [
      { label: "Settings", href: "/settings", icon: "settings" },
      { label: "Help", href: "mailto:hello@leftnote.example", icon: "help" },
    ],
  },
  icon: { background: "#1d5c42", foreground: "#f8fffb" },
  statuses: [
    { id: "open", label: "Open", is: "open" },
    {
      id: "done",
      label: "Done",
      is: "done",
      button: "It’s done",
      back: "Not done yet",
      isFinished: true,
    },
  ],
  kinds: [
    {
      id: "broken",
      label: "Broken",
      choice: "Something’s broken",
      many: "broken things",
      statuses: {
        done: { is: "fixed", button: "It’s fixed", back: "Not fixed yet" },
      },
    },
    {
      id: "to-do",
      label: "To do",
      choice: "Somebody has to do it",
      many: "things to do",
    },
    {
      id: "to-know",
      label: "To know",
      choice: "Just so you know",
      many: "things to know",
      isOnlyToKnow: true,
    },
  ],
  who: {
    by: { label: "By", anyone: "Everybody" },
    for: { label: "For", anyone: "Anybody", nobody: "Everybody" },
  },
  roles: {
    owner: { label: "Owner", choice: "Everything" },
    lead: {
      label: "Lead",
      choice: "Also see the week, change notes and throw them away",
    },
    member: { label: "Team", choice: "Read, write and answer" },
  },
  searchInAddress: true,
  perPage: 25,
};
