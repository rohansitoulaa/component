import type { Counts, Role } from "./data/types";
import type { PlaceRight } from "./may";

export type MenuItem = {
  label: string;
  /** A path in the app, or an address such as "mailto:help@example.com". */
  href: string;
  icon:
    | "day"
    | "night"
    | "late"
    | "list"
    | "fix"
    | "people"
    | "week"
    | "settings"
    | "help";
  /** Leaves it out for whoever may not. The door still checks. */
  right?: PlaceRight;
  /** At the bottom of a phone, where the thumb is. Up to three, and all the
      others are behind "More". */
  inBar?: boolean;
  /** Shows how many there are, and what screen readers hear after it. */
  count?: { of: keyof Counts; label: string };
};

/** Where a row stands on its way, such as "open" or "being cut". */
export type Status = StatusWords & {
  /** What `status` of a row says. It stands in the address of a filtered list. */
  id: string;
  /** Nothing is left to do with it. */
  isFinished?: boolean;
};

export type StatusWords = {
  /** In the list, the filter and the select. */
  label: string;
  /** After "It’s", such as "being cut". */
  is: string;
  /** The button that brings a row here from the status before. Without it the label is on it. */
  button?: string;
  /** Only for the last one: the button that takes it back by one. */
  back?: string;
};

export type Kind = {
  /** What `kind` of a row says. It stands in the address of a filtered list. */
  id: string;
  label: string;
  /** The answer when somebody writes a new one and is asked what it is. */
  choice: string;
  /** In a sentence, such as "No broken things by Ada." */
  many: string;
  /** There is nothing to do about it, so it has no status and no button. */
  isOnlyToKnow?: boolean;
  /** What this kind says instead, by the id of a status. */
  statuses?: Record<string, Partial<StatusWords>>;
};

export type App = {
  name: string;
  /** The team or the place it is for. It stands over the menu until the data
      says who is there and where. */
  place: string;
  /**
   * Such as "America/Los_Angeles". Every time in the app is the time there, and
   * it decides which day is today.
   */
  timeZone: string;
  /** Such as "12:00". What is written before it belongs to the night before. */
  dayStartsAt: string;
  /** Where the list is. For another one, rename the folder in app/(app) too. */
  listPath: `/${string}`;
  menu: { items: MenuItem[]; endItems: MenuItem[] };
  /** What the picture in the tab is drawn in. */
  icon: { background: string; foreground: string };
  /**
   * Two to eight, in the order that a row goes through them. The button on its
   * page leads to the next one. The first isn't finished, and one of them is.
   */
  statuses: Status[];
  /** An empty list, and no page asks for a kind or shows one. */
  kinds: Kind[];
  /**
   * Whom a row names. Leave one out, and its column, its filter and its line on
   * the page go.
   */
  who: {
    /** Who wrote it. */
    by?: { label: string; anyone: string };
    /** Who has it now. `nobody` is what it says without one. */
    for?: { label: string; anyone: string; nobody: string };
  };
  /** What somebody is here, and what the one who lets them in reads about it. */
  roles: Record<Role, { label: string; choice: string }>;
  /**
   * Whether what somebody searches for stands in the address, so that a search
   * can be sent to somebody. Say false when the rows are people or name them: a
   * name would stay in the history of the browser and in the logs of the
   * server. The search works the same, but a reload forgets it.
   */
  searchInAddress: boolean;
  /** The rows of the list on one page. */
  perPage: number;
};
