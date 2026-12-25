import { app } from "../app";
import { addDays, getLocalTime, getNight } from "../dates";
import { getFirstName, splitWords } from "../words";
import type { Api } from "./api";
import type {
  Note,
  NoteKind,
  NoteQuery,
  NoteRow,
  Person,
  PersonId,
  PersonRef,
  Result,
} from "./types";

/* The only place with made-up data. Nothing in it is left to chance, so the
   pictures and the tests are always the same. Delete this file once your own
   data is there. */

const people: Person[] = [
  {
    id: "p1",
    name: "Odile Marchetti",
    role: "owner",
    does: "Nights",
    phone: "(503) 555-0114",
  },
  {
    id: "p2",
    name: "Marcus Bell",
    role: "lead",
    does: "Mornings",
    phone: "(503) 555-0127",
  },
  {
    id: "p3",
    name: "Reyes Okafor",
    role: "member",
    does: "Repairs",
    phone: "(503) 555-0162",
  },
  {
    id: "p4",
    name: "Priya Raman",
    role: "member",
    does: "Mornings",
    phone: "(503) 555-0138",
  },
  {
    id: "p5",
    name: "Tomas Varga",
    role: "member",
    does: "Evenings",
    phone: "(503) 555-0151",
  },
];

const shifts = [
  { person: "p2", from: "05:30", until: "13:30" },
  { person: "p4", from: "07:00", until: "15:00" },
];

/** Monday morning, five minutes to six, in Portland. */
const start = "2027-06-14T05:55-07:00";
const lastNight = "2027-06-13";

type Entry = {
  id: string;
  at: string;
  by?: PersonId;
  text: string;
  isSystem?: boolean;
};
type Kept = Note & { entries: Entry[] };

/** For the thirteen nights before the last one, over and over. */
const sentences: [NoteKind, title: string, text: string, forWhom?: PersonId][] =
  [
    [
      "broken",
      "The mixer hums on two.",
      "It stops if you go to three. I used three for the rest.",
      "p3",
    ],
    [
      "to-know",
      "The flour came early.",
      "Twenty bags, by the stairs. One is torn, it’s on top.",
    ],
    [
      "to-do",
      "The drain in the back is slow.",
      "Hot water got it through for now. It wants the long brush.",
      "p4",
    ],
    [
      "broken",
      "Oven one runs hot on the left.",
      "Turn the trays after ten minutes or that side goes dark.",
      "p3",
    ],
    [
      "to-know",
      "Starter was fed at ten.",
      "It had doubled by one, so it’s happy.",
    ],
    ["to-do", "We’re low on sesame.", "Enough for two mornings.", "p2"],
    [
      "to-know",
      "The back door sticks when it rains.",
      "Lift it a little and it shuts.",
    ],
    [
      "to-know",
      "The café wants their order at six.",
      "They open early all week.",
      "p2",
    ],
    ["to-do", "Wash the grey cloths.", "They’re in the bag under the sink."],
    [
      "to-know",
      "I left the radio on.",
      "It keeps the street out. Turn it off when you come.",
    ],
    [
      "to-know",
      "Two bags on the shelf are paid for.",
      "Blue string. She comes at eight.",
    ],
    ["to-do", "Count the butter before you order.", "", "p2"],
    [
      "to-know",
      "It was a warm night.",
      "72°F in here at midnight. The dough was ready an hour early.",
    ],
    ["to-know", "The new salt is coarser.", "Weigh it, don’t scoop it."],
    [
      "to-do",
      "The light over the sink is going.",
      "It flickers. The spare one is on the top shelf.",
    ],
    ["to-know", "Somebody left a scarf.", "Green, on the hook by the door."],
    ["to-know", "The bins went out.", "All four."],
    [
      "to-do",
      "Ring about the eggs.",
      "They sent medium again. The bill says large.",
      "p2",
    ],
    ["to-know", "No cinnamon buns left over.", "That’s four nights in a row."],
    ["to-know", "The timer is five minutes fast.", "The one with tape on it."],
  ];

/** How many there were a night, from Monday 31 May on. */
const nights = [5, 4, 4, 3, 5, 6, 5, 4, 6, 5, 3, 7, 8];
const firstNight = "2027-05-31";

/** When they were written. A long night begins at noon. */
const evening = [
  ["20:40", "p5"],
  ["21:15", "p5"],
  ["22:30", "p1"],
  ["23:05", "p1"],
  ["23:40", "p1"],
] as const;
const lateOnes = [
  ["00:50", "p1"],
  ["02:15", "p1"],
] as const;
const dayOnes = [
  ["13:10", "p2"],
  ["14:45", "p4"],
] as const;

const at = (day: string, time: string) =>
  `${time < app.dayStartsAt ? addDays(day, 1) : day}T${time}-07:00`;

function makeOldNotes(): Kept[] {
  let number = 0;
  return nights.flatMap((count, night) => {
    const day = addDays(firstNight, night);
    const slots = [
      ...dayOnes.slice(0, Math.max(count - 5, 0)),
      ...evening,
      ...lateOnes,
    ].slice(0, count);
    return slots.map(([time, by]): Kept => {
      const [kind, title, text, forWhom] = sentences[number % sentences.length];
      const id = `n${249 + number}`;
      const writtenAt = at(day, time);
      // The last mixer and the last drain are still waiting.
      const isOpen = number === 60 || number === 62;
      const isMixer = title.includes("mixer");
      number += 1;
      const readAt = `${addDays(day, 1)}T05:40-07:00`;
      const doer = forWhom === by ? "p4" : (forWhom ?? "p4");
      return {
        id,
        title,
        text,
        kind,
        status: isOpen ? "open" : "done",
        urgent: false,
        thing: isOpen && isMixer ? "The mixer" : undefined,
        next: isOpen && isMixer ? "Reyes looks at it on Friday" : undefined,
        by,
        for: forWhom === by ? undefined : forWhom,
        writtenAt,
        readBy: [
          { person: "p2", at: readAt },
          { person: "p4", at: `${addDays(day, 1)}T07:05-07:00` },
        ].filter(({ person }) => person !== by),
        entries:
          kind === "to-know" || isOpen
            ? []
            : [
                {
                  id: `${id}-1`,
                  at: `${addDays(day, 1)}T10:20-07:00`,
                  by: doer,
                  text: `${getFirstName(findPerson(doer).name)} ${app.kinds[kind].done?.said}`,
                  isSystem: true,
                },
              ],
      };
    });
  });
}

function makeLastNight(): Kept[] {
  const make = (
    note: Pick<Kept, "id" | "title" | "kind" | "by"> &
      Partial<Kept> & { time: string },
  ): Kept => {
    const { time, ...rest } = note;
    return {
      text: "",
      status: note.kind === "to-know" ? "done" : "open",
      urgent: false,
      writtenAt: at(lastNight, time),
      readBy: [],
      entries: [],
      ...rest,
    };
  };
  return [
    make({
      id: "n314",
      time: "21:15",
      title: "The school wants 40 rolls, not 30.",
      text: "They rang at nine. It’s on the board.",
      kind: "to-do",
      by: "p5",
      for: "p2",
    }),
    make({
      id: "n315",
      time: "22:05",
      title: "The good knives are locked in the office.",
      kind: "to-know",
      by: "p1",
      readBy: [{ person: "p2", at: at(lastNight, "22:20") }],
    }),
    make({
      id: "n316",
      time: "22:30",
      title: "Out of small boxes.",
      text: "Used the big ones with paper in them. Marcus, can you order?",
      kind: "to-do",
      by: "p1",
      for: "p2",
    }),
    make({
      id: "n317",
      time: "23:05",
      title: "The rye is slow tonight.",
      text: "Kitchen’s at 61°F. Give it till six before it goes in.",
      kind: "to-know",
      by: "p1",
      for: "p2",
    }),
    make({
      id: "n318",
      time: "23:40",
      title: "Freezer two is acting up again.",
      text: "It’s at 26°F and climbing. Moved the dough to one. Reyes is coming at seven.",
      kind: "broken",
      urgent: true,
      thing: "Freezer two",
      next: "Reyes comes at seven",
      by: "p1",
      for: "p3",
      entries: [
        {
          id: "n318-1",
          at: at(lastNight, "23:52"),
          by: "p3",
          text: "Keep it shut till I’m there.",
        },
        {
          id: "n318-2",
          at: at(lastNight, "02:15"),
          by: "p1",
          text: "28°F. I put a chair in front of the door.",
        },
      ],
    }),
  ];
}

function makeFirstNotes(): Kept[] {
  const make = (
    id: string,
    title: string,
    text: string,
    writtenAt: string,
    fixedAt: string,
  ): Kept => ({
    id,
    title,
    text,
    kind: "broken",
    status: "done",
    urgent: false,
    thing: "Freezer two",
    cause: "the door seal",
    by: "p1",
    for: "p3",
    writtenAt,
    readBy: [{ person: "p2", at: fixedAt }],
    entries: [
      {
        id: `${id}-1`,
        at: fixedAt,
        by: "p3",
        text: "It was the door seal. New one is in.",
      },
      {
        id: `${id}-2`,
        at: fixedAt,
        by: "p3",
        text: `Reyes ${app.kinds.broken.done?.said}`,
        isSystem: true,
      },
    ],
  });
  return [
    make(
      "n61",
      "Freezer two won’t stay cold.",
      "19°F at two, 24 at four. I packed it with ice from the bar next door.",
      "2026-10-21T23:20-07:00",
      "2026-10-22T09:15-07:00",
    ),
    make(
      "n187",
      "Freezer two is at 24°F.",
      "Same as in October, I think. Listen to it when you open the door.",
      "2027-03-09T22:50-08:00",
      "2027-03-10T08:40-08:00",
    ),
  ];
}

const findPerson = (id: PersonId) =>
  people.find((person) => person.id === id) as Person;

function toRef(id: PersonId): PersonRef {
  const { name, phone } = findPerson(id);
  return { id, name, phone };
}

const done = { ok: true, data: undefined } as const;
const no = <const T extends "not-found" | "read-only" | "invalid">(
  problem: T,
) => ({ ok: false, problem }) as const;

/** The same functions as the door has, with an answer at once. */
export type Example = {
  [Name in keyof Api]: (
    ...given: Parameters<Api[Name]>
  ) => Awaited<ReturnType<Api[Name]>>;
};

export function createExample({
  isReadOnly = false,
  meId = "p2",
}: {
  /** On a live address nobody may write in it, because everybody sees it. */
  isReadOnly?: boolean;
  /** Who is signed in. */
  meId?: PersonId;
} = {}): Example {
  // The newest first, which is how every list wants them.
  const notes = [
    ...makeFirstNotes(),
    ...makeOldNotes(),
    ...makeLastNight(),
  ].reverse();
  const me = findPerson(meId);
  let minutes = 0;
  let count = 0;

  /** The clock stands still while people read, and goes on a minute with each change. */
  const getNow = () => {
    const time = Date.parse(start) + minutes * 60_000;
    return `${getLocalTime("America/Los_Angeles", new Date(time).toISOString())}-07:00`;
  };
  const tick = () => {
    const now = getNow();
    minutes += 1;
    return now;
  };

  const find = (id: string) => notes.find((note) => note.id === id);
  const nightOf = ({ writtenAt }: Note) =>
    getNight(getLocalTime(app.timeZone, writtenAt), app.dayStartsAt);

  function toRow({ entries, readBy, ...note }: Kept): NoteRow {
    const answers = entries.filter(({ isSystem }) => !isSystem);
    return {
      ...note,
      by: toRef(note.by),
      for: note.for ? toRef(note.for) : undefined,
      readAt:
        note.by === me.id
          ? note.writtenAt
          : readBy.find(({ person }) => person === me.id)?.at,
      answers: answers.length,
      lastAnswerAt: answers.at(-1)?.at,
    };
  }

  function matches(note: Kept, { q, kind, status, by }: Partial<NoteQuery>) {
    if ((status === "thrown-away") !== (note.thrownAwayAt !== undefined))
      return false;
    if (status && status !== "thrown-away" && note.status !== status)
      return false;
    if (kind && note.kind !== kind) return false;
    if (by && note.by !== by) return false;
    if (!q) return true;
    const words = `${note.title} ${note.text}`.toLowerCase();
    return q
      .toLowerCase()
      .split(/\s+/)
      .every((word) => words.includes(word));
  }
  const countWith = (query: Partial<NoteQuery>) =>
    notes.filter((note) => matches(note, query)).length;

  function write<T>(work: () => Result<T>): Result<T> {
    return isReadOnly ? no("read-only") : work();
  }

  function addEntry(note: Kept, entry: Omit<Entry, "id">) {
    const added = { ...entry, id: `${note.id}-${note.entries.length + 1}` };
    // New objects, so that a page can tell what changed.
    note.entries = [...note.entries, added];
    return added;
  }

  return {
    getMe: () => ({ ok: true, data: me }),

    getPeople: () => ({ ok: true, data: people }),

    getCounts: () => {
      const night = nightOf({ writtenAt: getNow() } as Note);
      return {
        ok: true,
        data: {
          unread: notes.filter(
            (note) =>
              nightOf(note) === night &&
              !note.thrownAwayAt &&
              toRow(note).readAt === undefined,
          ).length,
          broken: countWith({ kind: "broken", status: "open" }),
        },
      };
    },

    getToday: () => {
      const night = nightOf({ writtenAt: getNow() } as Note);
      const there = notes.filter((note) => !note.thrownAwayAt);
      return {
        ok: true,
        data: {
          night,
          notes: there.filter((note) => nightOf(note) === night).map(toRow),
          broken: there
            .filter(
              ({ kind, status }) => kind === "broken" && status === "open",
            )
            .map(toRow),
          on: shifts.map(({ person, ...times }) => ({
            person: toRef(person),
            ...times,
          })),
        },
      };
    },

    getNotes: (asked) => {
      const known = people.some(({ id }) => id === asked.by);
      const { kind, status, by, ...query } = {
        ...asked,
        by: known ? asked.by : undefined,
      };
      const found = notes.filter((note) =>
        matches(note, { ...query, kind, status, by }),
      );
      const { perPage } = app;
      const pages = Math.max(Math.ceil(found.length / perPage), 1);
      const page = Math.min(query.page, pages);
      if (query.sort === "written") found.reverse();
      if (query.sort.endsWith("title")) {
        found.sort((a, b) => a.title.localeCompare(b.title, "en"));
        if (query.sort === "-title") found.reverse();
      }
      const { q } = query;
      return {
        ok: true,
        data: {
          query: { ...query, kind, status, by, page },
          notes: found.slice((page - 1) * perPage, page * perPage).map(toRow),
          found: found.length,
          total: countWith({}),
          pages,
          perPage,
          counts: {
            kind: {
              broken: countWith({ q, status, by, kind: "broken" }),
              "to-do": countWith({ q, status, by, kind: "to-do" }),
              "to-know": countWith({ q, status, by, kind: "to-know" }),
            },
            status: {
              open: countWith({ q, kind, by, status: "open" }),
              done: countWith({ q, kind, by, status: "done" }),
              "thrown-away": countWith({ q, kind, by, status: "thrown-away" }),
            },
            by: Object.fromEntries(
              people.map(({ id }) => [
                id,
                countWith({ q, kind, status, by: id }),
              ]),
            ),
          },
          people: people.map(({ id }) => toRef(id)),
        },
      };
    },

    getNote: (id) => {
      const note = find(id);
      if (!note) return no("not-found");
      const reads = note.readBy.map(({ person, at }) => ({
        id: `${id}-read-${person}`,
        at,
        text: `${getFirstName(findPerson(person).name)} read it.`,
        isSystem: true,
      }));
      const said = note.entries.map(({ by, ...entry }) => ({
        ...entry,
        by: by ? toRef(by) : undefined,
      }));
      return {
        ok: true,
        data: {
          note: {
            ...toRow(note),
            readBy: note.readBy.map(({ person, at }) => ({
              person: toRef(person),
              at,
            })),
          },
          history: [
            {
              id: `${id}-0`,
              at: note.writtenAt,
              by: toRef(note.by),
              text: note.text || note.title,
            },
            ...[...reads, ...said].sort(
              (a, b) => Date.parse(a.at) - Date.parse(b.at),
            ),
          ],
          before: note.thing
            ? notes
                .filter(
                  (other) =>
                    other.thing === note.thing &&
                    !other.thrownAwayAt &&
                    Date.parse(other.writtenAt) < Date.parse(note.writtenAt),
                )
                .map(({ id, title, writtenAt, cause }) => ({
                  id,
                  title,
                  writtenAt,
                  cause,
                }))
            : [],
          people: people.map(({ id }) => toRef(id)),
          now: getNow(),
        },
      };
    },

    addNote: ({ words, kind, urgent, for: forWhom }) =>
      write(() => {
        if (forWhom && !people.some(({ id }) => id === forWhom))
          return no("invalid");
        count += 1;
        const id = `n${318 + count}`;
        notes.unshift({
          ...splitWords(words),
          id,
          kind,
          status: kind === "to-know" ? "done" : "open",
          urgent,
          by: me.id,
          for: forWhom,
          writtenAt: tick(),
          readBy: [],
          entries: [],
        });
        return { ok: true, data: { id } };
      }),

    addAnswer: (id, text) =>
      write(() => {
        const note = find(id);
        if (!note) return no("not-found");
        const entry = addEntry(note, { at: tick(), by: me.id, text });
        return { ok: true, data: { ...entry, by: toRef(me.id) } };
      }),

    markRead: (ids) =>
      write(() => {
        const unread = ids
          .map(find)
          .filter((note) => note && toRow(note).readAt === undefined);
        if (unread.length === 0) return done;
        const at = tick();
        for (const note of unread) {
          if (note) note.readBy = [...note.readBy, { person: me.id, at }];
        }
        return done;
      }),

    change: (id, { words, kind, status, for: forWhom }) =>
      write(() => {
        const note = find(id);
        if (!note) return no("not-found");
        if (forWhom && !people.some((person) => person.id === forWhom))
          return no("invalid");
        const at = tick();
        const name = getFirstName(me.name);
        const say = (text: string) =>
          addEntry(note, {
            at,
            by: me.id,
            text: `${name} ${text}`,
            isSystem: true,
          });
        if (words !== undefined) {
          Object.assign(note, splitWords(words));
          say("changed the words.");
        }
        if (kind && kind !== note.kind) {
          note.kind = kind;
          note.status = kind === "to-know" ? "done" : "open";
          say(`put it under “${app.kinds[kind].label}”.`);
        }
        if (forWhom !== undefined) {
          note.for = forWhom ?? undefined;
          say(
            forWhom
              ? `gave it to ${getFirstName(findPerson(forWhom).name)}.`
              : "gave it to everybody.",
          );
        }
        if (status && status !== note.status) {
          note.status = status;
          const words = app.kinds[note.kind].done;
          if (words) say(status === "done" ? words.said : words.undone);
        }
        return done;
      }),

    throwAway: (ids) =>
      write(() => {
        const at = tick();
        for (const id of ids) {
          const note = find(id);
          if (note) note.thrownAwayAt ??= at;
        }
        return done;
      }),

    bringBack: (ids) =>
      write(() => {
        for (const id of ids) delete find(id)?.thrownAwayAt;
        return done;
      }),
  };
}

/** For the door, where every answer takes a while. */
export function toApi(example: Example): Api {
  return Object.fromEntries(
    Object.entries(example).map(([name, answer]) => [
      name,
      async (...given: unknown[]) =>
        (answer as (...given: unknown[]) => unknown)(...given),
    ]),
  ) as unknown as Api;
}
