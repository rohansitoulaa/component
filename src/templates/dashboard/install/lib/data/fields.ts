import { app } from "../app";
import { isId } from "../query";
import { findKind, findStatus, thrownAway } from "../statuses";
import type { Api } from "./api";
import type {
  Counts,
  HistoryItem,
  Me,
  NotePage,
  NoteRow,
  NoteWithHistory,
  Person,
  PersonPage,
  PersonRef,
  Place,
  Settings,
  Today,
  Week,
} from "./types";

/* What may leave the server, field by field. A page is drawn in the browser, so
   all that it is handed can be read there. A row from a database with a password
   in it loses the password here. A field that is new in lib/data/types.ts has to
   be named here too, and the compiler says so. */

type Read = (value: unknown) => unknown;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Text, a number, yes or no, or null. Never something with more inside. A time
 * from a database is often a Date, and the types say text. A column that is only
 * a day has to come as "2027-06-13" already: a Date would add an hour to it.
 */
const plain: Read = (value) => {
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  return typeof value === "object" && value !== null ? undefined : value;
};

const list =
  (read: Read): Read =>
  (value) =>
    Array.isArray(value) ? value.map((one) => read(one)) : undefined;

const fields =
  <T>(reads: { [Key in keyof Required<T>]: Read }): Read =>
  (value) => {
    if (!isObject(value)) return value === null ? null : undefined;
    const kept = Object.entries<Read>(reads).flatMap(([key, read]) =>
      value[key] === undefined ? [] : [[key, read(value[key])]],
    );
    return Object.fromEntries(kept);
  };

const number: Read = (value) => (typeof value === "number" ? value : undefined);

/** Only the names from lib/app.ts, which can be others in every app. */
const numbersOf =
  (getNames: () => string[]): Read =>
  (value) =>
    fields<Record<string, number>>(
      Object.fromEntries(getNames().map((name) => [name, number])),
    )(value);

/** Stops the answer. A row would stand under a status that it doesn't have. */
class UnknownStatus extends Error {
  name = "UnknownStatus";
}
const status: Read = (value) => {
  if (!findStatus(value)) throw new UnknownStatus();
  return value;
};
/** Without kinds there are none, whatever the data says. */
const kind: Read = (value) => {
  if (value === null || app.kinds.length === 0) return undefined;
  if (!findKind(value)) throw new UnknownStatus();
  return value;
};

/** A number for each person, by their id. */
const numberById: Read = (value) =>
  isObject(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          ([id, one]) => isId(id) && typeof one === "number",
        ),
      )
    : undefined;

const nothing: Read = () => undefined;

const ref = fields<PersonRef>({ id: plain, name: plain, phone: plain });

const personFields = {
  id: plain,
  name: plain,
  role: plain,
  does: plain,
  phone: plain,
  today: fields<NonNullable<Person["today"]>>({
    from: plain,
    until: plain,
    isOn: plain,
  }),
};
const person = fields<Person>(personFields);

const noteFields = {
  id: plain,
  title: plain,
  text: plain,
  kind,
  status,
  urgent: plain,
  thing: plain,
  next: plain,
  cause: plain,
  writtenAt: plain,
  thrownAwayAt: plain,
  by: ref,
  for: ref,
  readAt: plain,
  answers: plain,
  lastAnswerAt: plain,
};
const note = fields<NoteRow>(noteFields);

const historyItem = fields<HistoryItem>({
  id: plain,
  at: plain,
  by: ref,
  text: plain,
  isSystem: plain,
});

export const readMe = fields<Me>({
  ...personFields,
  place: fields<Place>({
    id: plain,
    name: plain,
    nightEndsAt: plain,
    owner: ref,
  }),
});

/** For every question and every change. One without a line here doesn't compile. */
export const answers: Record<Exclude<keyof Api, "getMe">, Read> = {
  getCounts: fields<Counts>({ today: plain, still: plain }),
  getToday: fields<Today>({
    day: plain,
    notes: list(note),
    still: list(note),
    on: list(
      fields<NonNullable<Today["on"]>[number]>({
        person: ref,
        from: plain,
        until: plain,
      }),
    ),
    nightPerson: ref,
    start: fields<NonNullable<Today["start"]>>({
      hasSomebody: plain,
      hasNight: plain,
    }),
  }),
  getNotes: fields<NotePage>({
    query: fields<NotePage["query"]>({
      q: plain,
      kind: plain,
      status: plain,
      by: plain,
      for: plain,
      sort: plain,
      page: plain,
    }),
    notes: list(note),
    found: plain,
    total: plain,
    pages: plain,
    perPage: plain,
    counts: fields<NotePage["counts"]>({
      kind: numbersOf(() => app.kinds.map(({ id }) => id)),
      status: numbersOf(() => [
        ...app.statuses.map(({ id }) => id),
        thrownAway,
      ]),
      by: numberById,
      for: numberById,
    }),
    people: list(ref),
  }),
  getNote: fields<NoteWithHistory>({
    note: fields<NoteWithHistory["note"]>({
      ...noteFields,
      readBy: list(
        fields<NonNullable<NoteWithHistory["note"]["readBy"]>[number]>({
          person: ref,
          at: plain,
        }),
      ),
    }),
    history: list(historyItem),
    before: list(
      fields<NonNullable<NoteWithHistory["before"]>[number]>({
        id: plain,
        title: plain,
        writtenAt: plain,
        cause: plain,
      }),
    ),
    people: list(ref),
    now: plain,
  }),
  getWriters: list(plain),
  getPeople: list(person),
  getPerson: fields<PersonPage>({
    person,
    open: list(note),
    lately: list(
      fields<PersonPage["lately"][number]>({
        id: plain,
        note: fields<PersonPage["lately"][number]["note"]>({
          id: plain,
          title: plain,
        }),
        at: plain,
        did: plain,
        words: plain,
      }),
    ),
  }),
  getWeek: fields<Week>({
    period: fields<Week["period"]>({ from: plain, until: plain }),
    isRunning: plain,
    hasBefore: plain,
    nightEndsAt: plain,
    left: plain,
    leftBefore: plain,
    readInTime: plain,
    still: plain,
    nights: list(
      fields<Week["nights"][number]>({ night: plain, count: plain }),
    ),
    comesBack: list(
      fields<Week["comesBack"][number]>({
        thing: plain,
        times: plain,
        since: plain,
        last: fields<Week["comesBack"][number]["last"]>({
          id: plain,
          writtenAt: plain,
        }),
        causes: list(plain),
      }),
    ),
  }),
  getSettings: fields<Settings>({
    you: fields<Settings["you"]>({ name: plain, phone: plain, email: plain }),
    night: fields<Settings["night"]>({
      broken: plain,
      questions: plain,
      from: plain,
    }),
    place: fields<NonNullable<Settings["place"]>>({
      name: plain,
      nightEndsAt: plain,
      thrownAway: plain,
    }),
  }),
  addNote: fields<{ id: string }>({ id: plain }),
  addAnswer: historyItem,
  markRead: nothing,
  change: nothing,
  throwAway: nothing,
  bringBack: nothing,
  deleteThrownAway: nothing,
  saveSettings: nothing,
  invite: nothing,
};
