/* What a note and a person are. After a change here the compiler names every
   place that has to follow, and only those: the words are in lib/texts.ts. */

export type Problem =
  | "not-found"
  | "not-allowed"
  | "signed-out"
  /** The example on a live address: everybody would write on the same board. */
  | "read-only"
  /** What was sent can't be right. `fields` says why, by the name of the field. */
  | "invalid"
  /** Only the browser says this: there is no connection, and it can't wait for one. */
  | "offline"
  /** Somebody else moved it to another status while the page was open. */
  | "moved"
  /** It was sent and no answer came, so it may have arrived. */
  | "unsure"
  | "failed";

/** Everything that can go wrong comes back as a value. Nothing is thrown. */
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; problem: Problem; fields?: Record<string, string> };

/** Never a name: it stands in the address. */
export type PersonId = string;

export type Role = "owner" | "lead" | "member";

export type Person = {
  id: PersonId;
  name: string;
  role: Role;
  /** What they do, in a word or two, such as "Mornings". */
  does: string;
  phone?: string;
  /** When they work today. */
  today?: Shift & { isOn: boolean };
};

/** Such as "05:30" to "13:30". */
export type Shift = { from: string; until: string };

/** The kitchen, the shop or the team that all of it belongs to. */
export type Place = {
  /** What every row belongs to. */
  id: string;
  name: string;
  /** Such as "06:00". What is read before it was read in time. */
  nightEndsAt?: string;
  /** Who decides what others may see here. */
  owner?: PersonRef;
};

/** Who is signed in, and where. */
export type Me = Person & { place: Place };

/** As much of a person as a note has to show. */
export type PersonRef = Pick<Person, "id" | "name" | "phone">;

export type Note = {
  /** Never a name or a title: it stands in the address. */
  id: string;
  title: string;
  text: string;
  /** One of `kinds` in lib/app.ts. */
  kind?: string;
  /**
   * One of `statuses` in lib/app.ts. The door answers "failed" for any other.
   * What is only good to know is finished from the start.
   */
  status: string;
  /** It can't wait. */
  urgent?: boolean;
  /** What it is about, such as "Freezer two". Notes about the same thing are listed together. */
  thing?: string;
  /** What happens now, such as "Somebody comes at seven". */
  next?: string;
  /** What it turned out to be, such as "the door seal". */
  cause?: string;
  /**
   * When it has to be done. A moment with its offset, such as
   * "2027-06-14T07:30-07:00", or only a day, such as "2027-06-18". What has one
   * stands first on the first page.
   */
  due?: string;
  by?: PersonId;
  for?: PersonId;
  /** With its offset, such as "2027-06-13T23:40-07:00". */
  writtenAt: string;
  readBy: { person: PersonId; at: string }[];
  thrownAwayAt?: string;
};

/**
 * How many rows are missing because their status or kind isn't in lib/app.ts.
 * The door counts them, and the page says so. Never send it yourself.
 */
export type WithUnshown = { unshown?: number };

/** A note in a list, for the one who asks. */
export type NoteRow = Omit<Note, "by" | "for" | "readBy"> & {
  by?: PersonRef;
  for?: PersonRef;
  /** When the one who asks read it. Your own note is read from the start. */
  readAt?: string;
  answers?: number;
  /** The newest thing that somebody said about it. */
  lastAnswer?: { at: string; by?: PersonRef; text: string };
};

export type HistoryItem = {
  id: string;
  at: string;
  /** Who wrote it. */
  by?: PersonRef;
  text: string;
  /** The app wrote it, such as "Ada read it." */
  isSystem?: boolean;
};

export type NoteWithHistory = {
  note: NoteRow & { readBy?: { person: PersonRef; at: string }[] };
  /** The oldest first. The note itself is the first one, if it has no other place. */
  history: HistoryItem[];
  /** Earlier notes about the same thing, the newest first. */
  before?: Pick<Note, "id" | "title" | "writtenAt" | "cause">[];
  /** Whom it can be given to. */
  people: PersonRef[];
  /** The time at the door when it was opened. */
  now: string;
};

/** The first page. What belongs on it is the one thing that every product says
    for itself: here it is last night, and at a workshop what is promised today. */
export type Today = WithUnshown & {
  /** The day it is about, such as "2027-06-13". Here the one the night began on. */
  day: string;
  /** What to go through now, in the order it is shown. */
  notes: NoteRow[];
  /** What isn't finished from before. It stands beside the list. */
  still: NoteRow[];
  /**
   * What isn't finished and is for the one who asks, in the order it is shown.
   * Read or not: what somebody has read isn't done yet. Without it there is no
   * "Yours to do".
   */
  yours?: NoteRow[];
  /** Who works today. Without anybody it isn't shown. */
  on?: { person: PersonRef; from: string; until: string }[];
  /** Who was there in the night. Rung when nobody wrote anything. */
  nightPerson?: PersonRef;
  /** Only while there has never been a note: what else a new place needs. */
  start?: { hasSomebody: boolean; hasNight: boolean };
};

/** What the menu shows: how much of today is left, and how much from before. */
export type Counts = { today: number; still: number };

export type NoteQuery = {
  q?: string;
  kind?: string;
  /** One of `statuses` in lib/app.ts, or "thrown-away". */
  status?: string;
  by?: PersonId;
  for?: PersonId;
  sort: "-written" | "written" | "title" | "-title";
  page: number;
};

export type NotePage = WithUnshown & {
  /** What was really asked: a page after the last one is the last one. */
  query: NoteQuery;
  notes: NoteRow[];
  /** How many match. */
  found: number;
  /** How many there are without any filter. */
  total: number;
  pages: number;
  perPage: number;
  /** How many each choice would show, with the other filters as they are. */
  counts: {
    kind?: Record<string, number>;
    status: Record<string, number>;
    by?: Record<PersonId, number>;
    for?: Record<PersonId, number>;
  };
  people: PersonRef[];
};

export type NewNote = {
  /** The first line becomes the title. */
  words: string;
  kind?: string;
  for?: PersonId;
  urgent: boolean;
};

export type NoteChange = {
  words?: string;
  kind?: string;
  status?: string;
  /** Null takes it from everybody. */
  for?: PersonId | null;
  /**
   * What the page showed of everything that is changed. If one of them is
   * something else by now, answer "moved": two quick taps must not go two
   * steps, and nobody writes over what a colleague has just written.
   */
  from: {
    /** The title and the text, as `joinWords` in lib/words.ts puts them. */
    words?: string;
    kind?: string | null;
    status?: string;
    for?: PersonId | null;
  };
};

export type PersonPage = WithUnshown & {
  person: Person;
  /** What is open and for them, the newest first. */
  open: NoteRow[];
  /** What they did, the latest first. */
  lately: {
    id: string;
    note: Pick<Note, "id" | "title">;
    at: string;
    did: "wrote" | "answered" | "closed";
    /** What they wrote, if it says more than the title. */
    words?: string;
  }[];
};

/** For the search that opens with Ctrl K. Five of each are shown at most. */
export type Found = {
  notes: (Pick<Note, "id" | "title" | "writtenAt"> & { by?: PersonRef })[];
  people: Pick<Person, "id" | "name" | "does">[];
};

/** Null is one that couldn't be had. It is never shown as a zero. */
export type Figure = number | null;

export type Week = {
  /** Which nights the figures are from. A figure without its days says nothing. */
  period: { from: string; until: string };
  /** More can still come. */
  isRunning: boolean;
  hasBefore: boolean;
  nightEndsAt?: string;
  left: Figure;
  leftBefore: Figure;
  readInTime: Figure;
  /** Broken by the end of that week, and not fixed today. */
  still: Figure;
  /** The week before and this one. None when there has never been a note. */
  nights: { night: string; count: Figure }[];
  /** What broke more than once, the most often first. */
  comesBack: {
    thing: string;
    times: number;
    since: string;
    last: Pick<Note, "id" | "writtenAt">;
    /** One for each time that somebody found out. */
    causes: string[];
  }[];
};

export type Settings = {
  you: { name: string; phone: string; email: string };
  /** The app rings nobody. Whatever does has to look here first. */
  night: { broken: boolean; questions: boolean; from: string };
  /** Only for whoever may change it. */
  place?: { name: string; nightEndsAt?: string; thrownAway: number };
};

/** One part of the settings at a time. */
export type SettingsChange = Partial<{
  you: Settings["you"];
  night: Settings["night"];
  place: Pick<Place, "name" | "nightEndsAt">;
}>;

/** What the form of the settings sends. Nothing about it is known yet. */
export type SettingsValues = Record<string, string | boolean>;
