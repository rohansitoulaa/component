import type { App } from "./app-type";

/* What the app is called and how it speaks. Take a page out of the menu here
   when your product doesn't have it, and delete its folder in app/(app). */

export const app: App = {
  name: "Leftnote",
  place: "Alder Street",
  timeZone: "America/Los_Angeles",
  dayStartsAt: "12:00",
  menu: {
    items: [
      {
        label: "Last night",
        href: "/today",
        icon: "night",
        count: { of: "unread", label: "not read" },
      },
      { label: "All notes", href: "/notes", icon: "notes" },
      {
        // Not a page of its own. A view of the list is only an address.
        label: "To fix",
        href: "/notes?kind=broken&status=open",
        icon: "fix",
        count: { of: "broken", label: "open" },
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
  kinds: {
    broken: {
      label: "Broken",
      choice: "Something’s broken",
      many: "broken things",
      done: {
        label: "It’s fixed",
        undo: "Not fixed yet",
        said: "marked it as fixed.",
        undone: "opened it again.",
      },
    },
    "to-do": {
      label: "To do",
      choice: "Somebody has to do it",
      many: "things to do",
      done: {
        label: "It’s done",
        undo: "Not done yet",
        said: "marked it as done.",
        undone: "opened it again.",
      },
    },
    "to-know": {
      label: "To know",
      choice: "Just so you know",
      many: "things to know",
    },
  },
  roles: {
    owner: { label: "Owner", choice: "Everything" },
    lead: {
      label: "Lead",
      choice: "Also see the week, change notes and throw them away",
    },
    member: { label: "Team", choice: "Read, write and answer" },
  },
  statuses: { open: "Open", done: "Done", "thrown-away": "Thrown away" },
  searchInAddress: true,
  perPage: 25,
};
