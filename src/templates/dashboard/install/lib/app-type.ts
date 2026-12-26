import type { Counts, NoteKind, NoteQuery, Role } from "./data/types";
import type { PlaceRight } from "./may";

export type MenuItem = {
  label: string;
  /** A path in the app, or an address such as "mailto:help@example.com". */
  href: string;
  icon: "night" | "notes" | "fix" | "people" | "week" | "settings" | "help";
  /** Leaves it out for whoever may not. The door still checks. */
  right?: PlaceRight;
  /** Shows how many there are, and what screen readers hear after it. */
  count?: { of: keyof Counts; label: string };
};

export type App = {
  name: string;
  /** The team or the place it is for. It stands over the menu until the data
      says who is there and where. */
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
  /** What somebody is here, and what the one who lets them in reads about it. */
  roles: Record<Role, { label: string; choice: string }>;
  statuses: Record<NonNullable<NoteQuery["status"]>, string>;
  /**
   * Whether what somebody searches for stands in the address, so that a search
   * can be sent to somebody. Say false when the rows are people: a name would
   * stay in the history of the browser and in the logs of the server.
   */
  searchInAddress: boolean;
  /** The rows of the list on one page. */
  perPage: number;
};
