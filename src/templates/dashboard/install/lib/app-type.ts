import type { Counts, NoteKind, NoteQuery } from "./data/types";

export type MenuItem = {
  label: string;
  /** A path in the app, or an address such as "mailto:help@example.com". */
  href: string;
  icon: "night" | "notes" | "fix" | "help";
  /** Shows how many there are, and what screen readers hear after it. */
  count?: { of: keyof Counts; label: string };
};

export type App = {
  name: string;
  /** The team or the place it is for. It stands over the menu. */
  place: string;
  /** Such as "America/Los_Angeles". Every time in the app is the time there. */
  timeZone: string;
  /** Such as "12:00". What is written before it belongs to the night before. */
  dayStartsAt: string;
  menu: { items: MenuItem[]; endItems: MenuItem[] };
  /** What the picture in the tab is drawn in. */
  icon: { background: string; foreground: string };
  kinds: Record<
    NoteKind,
    {
      label: string;
      /** The answer to "What happened?" when somebody writes one. */
      choice: string;
      /** In a sentence, such as "No broken things by Priya." */
      many: string;
      /** The button that marks it as done, and the one that takes it back. Without them there is nothing to do. */
      done?: { label: string; undo: string; said: string; undone: string };
    }
  >;
  statuses: Record<NonNullable<NoteQuery["status"]>, string>;
  /** The rows of the list on one page. */
  perPage: number;
};
