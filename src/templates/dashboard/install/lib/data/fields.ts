import { app } from "../app";
import { logFailure } from "../log";
import { isId } from "../query";
import { findKind, findStatus, thrownAway } from "../statuses";
import type { Api } from "./api";
import type {
  Counts,
  Found,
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
  WithUnshown,
} from "./types";

/* What may leave the server, field by field. A page is drawn in the browser, so
   all that it is handed can be read there. A row from a database with a password
   in it loses the password here. A field that is new in lib/data/types.ts has to
   be named here too, and the compiler says so. */

type Read = (value: unknown) => unknown;
/** For what may be missing. A database says null there, and the types don't. */
type ReadMaybe = Read & { isMaybe: true };
const maybe = (read: Read): ReadMaybe =>
  Object.assign((value: unknown) => read(value ?? undefined) ?? undefined, {
    isMaybe: true as const,
  });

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
  (read: Read, most = Infinity): Read =>
  (value) =>
    Array.isArray(value)
      ? value.slice(0, most).map((one) => read(one))
      : undefined;

/** What the types mark with "?" has to be read with `maybe`, or it doesn't compile. */
type Reads<T> = {
  [Key in keyof Required<T>]: undefined extends T[Key] ? ReadMaybe : Read;
};

const fields =
  <T>(reads: Reads<T>): Read =>
  (value) => {
    if (!isObject(value)) return value === null ? null : undefined;
    const kept = Object.entries<Read>(reads)
      .map(([key, read]) => [key, read(value[key])] as const)
      .filter(([, read]) => read !== undefined);
    return Object.fromEntries(kept);
  };

const number: Read = (value) => (typeof value === "number" ? value : undefined);

/** Only the names from lib/app.ts, which can be others in every app. */
const numbersOf =
  (getNames: () => string[]): Read =>
  (value) =>
    fields<Record<string, number>>(
      Object.fromEntries(getNames().map((name) => [name, number] as const)),
    )(value);

/** Never shown. The row would stand under a status that it doesn't have. */
class UnknownStatus extends Error {
  name = "UnknownStatus";
}
const isKnown = (row: unknown) =>
  isObject(row) &&
  findStatus(row.status) !== undefined &&
  ((row.kind ?? null) === null ||
    app.kinds.length === 0 ||
    findKind(row.kind) !== undefined);

/**
 * One row that nobody can place doesn't take the others with it. The log gets
 * its id, and the page says how many are missing.
 */
const withoutUnknown =
  (name: string, lists: string[], read: Read): Read =>
  (value) => {
    if (!isObject(value)) return read(value);
    const unknown = new Set<unknown>();
    const kept = lists.flatMap((key) => {
      const rows = value[key];
      if (!Array.isArray(rows)) return [];
      for (const row of rows)
        if (!isKnown(row)) unknown.add(isObject(row) ? row.id : row);
      return [[key, rows.filter(isKnown)]];
    });
    for (const id of unknown)
      logFailure(name, new UnknownStatus(), isId(id) ? id : undefined);
    return read({
      ...value,
      ...Object.fromEntries(kept),
      unshown: unknown.size || undefined,
    });
  };
const unshown = { unshown: maybe(number) } satisfies Reads<WithUnshown>;

const status: Read = (value) => {
  if (!findStatus(value)) throw new UnknownStatus();
  return value;
};
/** Without kinds there are none, whatever the data says. */
const kind: Read = (value) => {
  if (value === undefined || app.kinds.length === 0) return undefined;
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

/** The same, where the types say that it may be missing. */
const plainMaybe = maybe(plain);
const ref = fields<PersonRef>({ id: plain, name: plain, phone: plainMaybe });
const who = maybe(ref);

const personFields = {
  id: plain,
  name: plain,
  role: plain,
  does: plain,
  phone: plainMaybe,
  today: maybe(
    fields<NonNullable<Person["today"]>>({
      from: plain,
      until: plain,
      isOn: plain,
    }),
  ),
};
const person = fields<Person>(personFields);

const noteFields = {
  id: plain,
  title: plain,
  text: plain,
  kind: maybe(kind),
  status,
  urgent: plainMaybe,
  thing: plainMaybe,
  next: plainMaybe,
  cause: plainMaybe,
  due: plainMaybe,
  writtenAt: plain,
  thrownAwayAt: plainMaybe,
  by: who,
  for: who,
  readAt: plainMaybe,
  answers: plainMaybe,
  lastAnswer: maybe(
    fields<NonNullable<NoteRow["lastAnswer"]>>({
      at: plain,
      by: who,
      text: plain,
    }),
  ),
};
const note = fields<NoteRow>(noteFields);

const historyItem = fields<HistoryItem>({
  id: plain,
  at: plain,
  by: who,
  text: plain,
  isSystem: plainMaybe,
});

export const readMe = fields<Me>({
  ...personFields,
  place: fields<Place>({
    id: plain,
    name: plain,
    nightEndsAt: plainMaybe,
    owner: who,
  }),
});

/** For every question and every change. One without a line here doesn't compile. */
export const answers: Record<Exclude<keyof Api, "getMe">, Read> = {
  getCounts: fields<Counts>({ today: plain, still: plain }),
  getToday: withoutUnknown(
    "getToday",
    ["notes", "still", "yours"],
    fields<Today>({
      ...unshown,
      day: plain,
      notes: list(note),
      still: list(note),
      yours: maybe(list(note)),
      on: maybe(
        list(
          fields<NonNullable<Today["on"]>[number]>({
            person: ref,
            from: plain,
            until: plain,
          }),
        ),
      ),
      nightPerson: who,
      start: maybe(
        fields<NonNullable<Today["start"]>>({
          hasSomebody: plain,
          hasNight: plain,
        }),
      ),
    }),
  ),
  getNotes: withoutUnknown(
    "getNotes",
    ["notes"],
    fields<NotePage>({
      ...unshown,
      query: fields<NotePage["query"]>({
        q: plainMaybe,
        kind: plainMaybe,
        status: plainMaybe,
        by: plainMaybe,
        for: plainMaybe,
        sort: plain,
        page: plain,
      }),
      notes: list(note),
      found: plain,
      total: plain,
      pages: plain,
      perPage: plain,
      counts: fields<NotePage["counts"]>({
        kind: maybe(numbersOf(() => app.kinds.map(({ id }) => id))),
        status: numbersOf(() => [
          ...app.statuses.map(({ id }) => id),
          thrownAway,
        ]),
        by: maybe(numberById),
        for: maybe(numberById),
      }),
      people: list(ref),
    }),
  ),
  getNote: fields<NoteWithHistory>({
    note: fields<NoteWithHistory["note"]>({
      ...noteFields,
      readBy: maybe(
        list(
          fields<NonNullable<NoteWithHistory["note"]["readBy"]>[number]>({
            person: ref,
            at: plain,
          }),
        ),
      ),
    }),
    history: list(historyItem),
    before: maybe(
      list(
        fields<NonNullable<NoteWithHistory["before"]>[number]>({
          id: plain,
          title: plain,
          writtenAt: plain,
          cause: plainMaybe,
        }),
      ),
    ),
    people: list(ref),
    now: plain,
  }),
  getFound: fields<Found>({
    notes: list(
      fields<Found["notes"][number]>({
        id: plain,
        title: plain,
        writtenAt: plain,
        by: who,
      }),
      5,
    ),
    people: list(
      fields<Found["people"][number]>({ id: plain, name: plain, does: plain }),
      5,
    ),
  }),
  getWriters: list(plain),
  getPeople: list(person),
  getPerson: withoutUnknown(
    "getPerson",
    ["open"],
    fields<PersonPage>({
      ...unshown,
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
          words: plainMaybe,
        }),
      ),
    }),
  ),
  getWeek: fields<Week>({
    period: fields<Week["period"]>({ from: plain, until: plain }),
    isRunning: plain,
    hasBefore: plain,
    nightEndsAt: plainMaybe,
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
    place: maybe(
      fields<NonNullable<Settings["place"]>>({
        name: plain,
        nightEndsAt: plainMaybe,
        thrownAway: plain,
      }),
    ),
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
