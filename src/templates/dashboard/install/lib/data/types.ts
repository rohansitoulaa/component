/* What a note and a person are. Change this file first: the compiler then
   shows every place that has to follow. */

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
  nightEndsAt: string;
  owner: PersonRef;
};

/** Who is signed in, and where. */
export type Me = Person & { place: Place };

/** As much of a person as a note has to show. */
export type PersonRef = Pick<Person, "id" | "name" | "phone">;

export type NoteKind = "broken" | "to-do" | "to-know";

export type Note = {
  /** Never a name or a title: it stands in the address. */
  id: string;
  title: string;
  text: string;
  kind: NoteKind;
  /** What is only good to know has nothing left to do, so it is done from the start. */
  status: "open" | "done";
  /** It can't wait. */
  urgent: boolean;
  /** What it is about, such as "Freezer two". Notes about the same thing are listed together. */
  thing?: string;
  /** What happens now, such as "Reyes comes at seven". */
  next?: string;
  /** What it turned out to be, such as "the door seal". */
  cause?: string;
  by: PersonId;
  for?: PersonId;
  /** With its offset, such as "2027-06-13T23:40-07:00". */
  writtenAt: string;
  readBy: { person: PersonId; at: string }[];
  thrownAwayAt?: string;
};

/** A note in a list, for the one who asks. */
export type NoteRow = Omit<Note, "by" | "for" | "readBy"> & {
  by: PersonRef;
  for?: PersonRef;
  /** When the one who asks read it. Your own note is read from the start. */
  readAt?: string;
  answers: number;
  lastAnswerAt?: string;
};

export type HistoryItem = {
  id: string;
  at: string;
  /** Who wrote it. */
  by?: PersonRef;
  text: string;
  /** The app wrote it, such as "Marcus read it." */
  isSystem?: boolean;
};

export type NoteWithHistory = {
  note: NoteRow & { readBy: { person: PersonRef; at: string }[] };
  /** The oldest first. The note itself is the first one. */
  history: HistoryItem[];
  /** Earlier notes about the same thing, the newest first. */
  before: Pick<Note, "id" | "title" | "writtenAt" | "cause">[];
  /** Whom it can be given to. */
  people: PersonRef[];
  /** The time at the door when it was opened. */
  now: string;
};

export type Today = {
  /** The day the night began on, such as "2027-06-13". */
  night: string;
  /** Every note from it, the newest first. */
  notes: NoteRow[];
  /** What is broken and not fixed, from any night. */
  broken: NoteRow[];
  on: { person: PersonRef; from: string; until: string }[];
  /** Who was there in the night. Rung when nobody wrote anything. */
  nightPerson?: PersonRef;
  /** Only while there has never been a note: what else a new place needs. */
  start?: { hasSomebody: boolean; hasNight: boolean };
};

/** What the menu shows beside its pages. */
export type Counts = { unread: number; broken: number };

export type NoteQuery = {
  q?: string;
  kind?: NoteKind;
  status?: Note["status"] | "thrown-away";
  by?: PersonId;
  sort: "-written" | "written" | "title" | "-title";
  page: number;
};

export type NotePage = {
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
    kind: Record<NoteKind, number>;
    status: Record<NonNullable<NoteQuery["status"]>, number>;
    by: Record<PersonId, number>;
  };
  people: PersonRef[];
};

export type NewNote = {
  /** The first line becomes the title. */
  words: string;
  kind: NoteKind;
  for?: PersonId;
  urgent: boolean;
};

export type NoteChange = {
  words?: string;
  kind?: NoteKind;
  status?: Note["status"];
  /** Null takes it from everybody. */
  for?: PersonId | null;
};

export type PersonPage = {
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

/** Null is one that couldn't be had. It is never shown as a zero. */
export type Figure = number | null;

export type Week = {
  /** Which nights the figures are from. A figure without its days says nothing. */
  period: { from: string; until: string };
  /** More can still come. */
  isRunning: boolean;
  hasBefore: boolean;
  nightEndsAt: string;
  left: Figure;
  leftBefore: Figure;
  readInTime: Figure;
  /** Written by the end of that week, and not fixed today. */
  stillBroken: Figure;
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
  place?: { name: string; nightEndsAt: string; thrownAway: number };
};

/** One part of the settings at a time. */
export type SettingsChange = Partial<{
  you: Settings["you"];
  night: Settings["night"];
  place: Pick<Place, "name" | "nightEndsAt">;
}>;

/** What the form of the settings sends. Nothing about it is known yet. */
export type SettingsValues = Record<string, string | boolean>;
