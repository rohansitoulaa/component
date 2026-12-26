import { app } from "../app";
import { addDays, getLocalTime, getMonday, getNight } from "../dates";
import { may } from "../may";
import {
  findKind,
  getBefore,
  getFirst,
  getStatus,
  getStatusIn,
  hasStatus,
  isFinished,
  thrownAway,
} from "../statuses";
import { getFirstName, joinWords, splitWords } from "../words";
import type { Api, Data } from "./api";
import type {
  Me,
  Note,
  NoteQuery,
  NoteRow,
  Person,
  PersonId,
  PersonPage,
  PersonRef,
  Place,
  Result,
  Settings,
} from "./types";
import { countWeek } from "./week";

/* The only place with made-up data. Nothing in it is left to chance, so the
   pictures and the tests are always the same. Delete this file once your own
   data is there. */

const team: Person[] = [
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
  /** They marked it as done with it. */
  isClosing?: boolean;
};
type Kept = Note & {
  by: PersonId;
  readBy: NonNullable<Note["readBy"]>;
  entries: Entry[];
};

/** How it was before anybody changed the lists in lib/app.ts. */
type Kind = "broken" | "to-do" | "to-know";

/** What it is here, in the lists that the app has now. */
const place = (kind: Kind, isOpen: boolean) => {
  const known = findKind(kind)?.id ?? app.kinds[0]?.id;
  return {
    kind: known,
    status:
      isOpen && hasStatus({ kind: known })
        ? app.statuses[0].id
        : getLastStatus(),
  };
};
const getLastStatus = () =>
  app.statuses.find((status) => status.isFinished)?.id ?? app.statuses[0].id;

/** What the history says after a name. */
const said = {
  broken: "marked it as fixed.",
  "to-do": "marked it as done.",
  "to-know": "",
};
const getSaid = (note: Pick<Note, "kind" | "status">, isBack: boolean) => {
  if (app.statuses.length > 2)
    return `put it under “${getStatus(note).label}”.`;
  if (isBack) return "opened it again.";
  return note.kind === "broken" ? said.broken : said["to-do"];
};

/** For the thirteen nights before the last one, over and over. */
const sentences: [Kind, title: string, text: string, forWhom?: PersonId][] = [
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
      const thing = title.includes("mixer")
        ? "The mixer"
        : title.includes("Oven one")
          ? "Oven one"
          : undefined;
      number += 1;
      const readAt = `${addDays(day, 1)}T05:40-07:00`;
      const doer = forWhom === by ? "p4" : (forWhom ?? "p4");
      return {
        id,
        title,
        text,
        ...place(kind, isOpen),
        urgent: false,
        thing,
        next: isOpen && thing ? "Reyes looks at it on Friday" : undefined,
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
                  text: `${getFirstName(findIn(team, doer).name)} ${said[kind]}`,
                  isSystem: true,
                  isClosing: true,
                },
              ],
      };
    });
  });
}

function makeLastNight(): Kept[] {
  const make = (
    note: Pick<Kept, "id" | "title" | "by"> &
      Partial<Omit<Kept, "kind">> & { kind: Kind; time: string },
  ): Kept => {
    const { time, kind, ...rest } = note;
    return {
      text: "",
      ...place(kind, kind !== "to-know"),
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
      due: at(lastNight, "07:30"),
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
    ...place("broken", false),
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
        text: `Reyes ${said.broken}`,
        isSystem: true,
        isClosing: true,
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

const findIn = (people: Person[], id: PersonId) =>
  people.find((person) => person.id === id) as Person;

/* For the worst day: more of everything than anybody will ever have. */

const firstNames =
  "Ada Bram Chioma Dario Esme Farid Greta Hugo Ines Jonas Kavya Lena Mateo Nadia Omar Petra Quentin Rosa Sami Tilda".split(
    " ",
  );
const lastNames =
  "Abbot Brandt Castillo Dogan Eriksen Falk Gupta Haddad Ivers Jansen Kowalski Lindqvist".split(
    " ",
  );
const longName = "Maximiliane Alexandra Theodora von Hohenlohe-Schillingsfürst";
const longTitle =
  "The delivery came to the wrong door again and the driver left all of it in the rain, so the flour is wet at the bottom, the sugar is one block, and somebody has to ring them before they send the next one.";

function makeCrowd(): Person[] {
  return Array.from({ length: 235 }, (_, index) => ({
    id: `p${6 + index}`,
    name:
      index === 0
        ? longName
        : `${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / firstNames.length)]}`,
    role: "member",
    does: ["Mornings", "Evenings", "Nights", "Deliveries"][index % 4],
  }));
}

/** 12,328 more, thirty a night back from May, and 115 in the last one. */
function makeCrowdedNotes(): Kept[] {
  return Array.from({ length: 12_328 }, (_, index): Kept => {
    const isLast = index >= 12_213;
    const back = Math.ceil((12_213 - index) / 30);
    const day = isLast ? lastNight : addDays(firstNight, -back);
    const [kind, title, text] = sentences[index % sentences.length];
    const minute = String(index % 60).padStart(2, "0");
    return {
      id: `m${index + 1}`,
      title,
      text,
      ...place(kind, kind !== "to-know" && index % 900 === 0),
      urgent: false,
      by: `p${1 + (index % 240)}`,
      writtenAt: at(day, `${18 + (index % 5)}:${minute}`),
      readBy: isLast
        ? []
        : [{ person: "p2", at: `${addDays(day, 1)}T05:40-07:00` }],
      entries: [],
    };
  }).toSorted((a, b) => Date.parse(a.writtenAt) - Date.parse(b.writtenAt));
}

/** How full it is. The gallery and the tests show all of them. */
export type Fullness =
  | "normal"
  /** Nobody has ever written anything, and nobody else is there. */
  | "first"
  /** Nobody wrote anything in the last night. */
  | "quiet"
  /** All of it is read. */
  | "done"
  /** Thousands of notes, and words that are far too long. */
  | "much";

function makeNotes(fullness: Fullness): Kept[] {
  if (fullness === "first") return [];
  const old = [...makeFirstNotes(), ...makeOldNotes()];
  if (fullness === "quiet") return old;
  const last = makeLastNight();
  if (fullness === "done") {
    const unread = last.filter(({ readBy }) => readBy.length === 0);
    unread.forEach((note, index) => {
      note.readBy = [
        { person: "p2", at: at(lastNight, index < 2 ? "05:56" : "05:57") },
      ];
    });
  }
  if (fullness !== "much") return [...old, ...last];
  for (const note of last) {
    if (note.id === "n316") note.by = "p6";
    if (note.id === "n317") note.title = longTitle;
    if (note.id === "n314")
      note.text = `They sent this: https://alderstreet.example/${"orders".repeat(20)}`;
  }
  const crowded = makeCrowdedNotes();
  return [
    ...crowded.filter(({ writtenAt }) => writtenAt < firstNight),
    ...old,
    ...crowded.filter(({ writtenAt }) => writtenAt >= firstNight),
    ...last,
  ].toSorted((a, b) => Date.parse(a.writtenAt) - Date.parse(b.writtenAt));
}

const inOrder = new Intl.Collator("en");
const done = { ok: true, data: undefined } as const;
const no = <
  const T extends
    "not-allowed" | "not-found" | "read-only" | "invalid" | "moved",
>(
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
  fullness = "normal",
  meId = fullness === "first" ? "p1" : "p2",
  placeId = "k1",
}: {
  /** On a live address nobody may write in it, because everybody sees it. */
  isReadOnly?: boolean;
  fullness?: Fullness;
  /** Who is signed in. */
  meId?: PersonId;
  placeId?: string;
} = {}): Example {
  // The newest first, which is how every list wants them.
  const notes = makeNotes(fullness).reverse();
  // Its own copies, because the settings change them.
  const people = [...team, ...(fullness === "much" ? makeCrowd() : [])]
    .filter(({ id }) => fullness !== "first" || id === meId)
    .map((person) => ({ ...person }));
  const byId = new Map(people.map((person) => [person.id, person]));
  const findPerson = (id: PersonId) => byId.get(id) as Person;
  const toRef = (id: PersonId): PersonRef => {
    const { name, phone } = findPerson(id);
    return { id, name, phone };
  };
  const me = findPerson(meId);
  const here: Omit<Place, "owner"> = {
    id: placeId,
    name: app.place,
    nightEndsAt: "06:00",
  };
  /** What a new place still needs. */
  const isReady = { hasSomebody: false, hasNight: false };
  const own: Omit<Settings, "place"> = {
    you: {
      name: me.name,
      phone: me.phone ?? "",
      email: `${getFirstName(me.name).toLowerCase()}@alderstreet.example`,
    },
    night: { broken: true, questions: false, from: "05:00" },
  };
  let minutes = fullness === "done" ? 3 : 0;
  let count = 0;
  /** What was made for each key, so that sending again makes nothing new. */
  const sent = new Map<string | undefined, string>();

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
  /** All of them, or none if one isn't there. */
  function findAll(ids: string[]) {
    const found = ids.flatMap((id) => find(id) ?? []);
    return found.length === ids.length ? found : undefined;
  }
  const nightOf = ({ writtenAt }: Pick<Note, "writtenAt">) =>
    getNight(getLocalTime(app.timeZone, writtenAt), app.dayStartsAt);

  function toRow({ entries, readBy, ...note }: Kept): NoteRow {
    const answers = entries.filter(({ isSystem }) => !isSystem);
    const last = answers.at(-1);
    return {
      ...note,
      by: toRef(note.by),
      for: note.for ? toRef(note.for) : undefined,
      readAt:
        note.by === me.id
          ? note.writtenAt
          : readBy.find(({ person }) => person === me.id)?.at,
      answers: answers.length,
      lastAnswer: last && {
        at: last.at,
        by: last.by ? toRef(last.by) : undefined,
        text: last.text,
      },
    };
  }

  /** What matches, and how many each choice would show. Each note is looked at once. */
  function search({ q, kind, status, by, for: forWhom }: Partial<NoteQuery>) {
    const words = q?.toLowerCase().split(/\s+/) ?? [];
    const found: Kept[] = [];
    const none = (ids: { id: string }[]): Record<string, number> =>
      Object.fromEntries(ids.map(({ id }) => [id, 0]));
    const counts = {
      kind: none(app.kinds),
      status: none([...app.statuses, { id: thrownAway }]),
      by: none(people),
      for: none(people),
    };
    for (const note of notes) {
      const is = note.thrownAwayAt ? thrownAway : note.status;
      // What was thrown away only shows when it is asked for.
      const fits = {
        status: status ? is === status : is !== thrownAway,
        kind: !kind || note.kind === kind,
        by: !by || note.by === by,
        for: !forWhom || note.for === forWhom,
      };
      const misses = Object.values(fits).filter((is) => !is).length;
      if (misses > 1) continue;
      if (words.length > 0) {
        const text = `${note.title} ${note.text}`.toLowerCase();
        if (!words.every((word) => text.includes(word))) continue;
      }
      // Each choice counts what the other filters let through.
      if (note.kind && (misses === 0 || !fits.kind))
        counts.kind[note.kind] += 1;
      if (misses === 0 || !fits.status) counts.status[is] += 1;
      if (misses === 0 || !fits.by) counts.by[note.by] += 1;
      if (note.for && (misses === 0 || !fits.for)) counts.for[note.for] += 1;
      if (misses === 0) found.push(note);
    }
    return { found, counts };
  }
  /** Without a kind for it, whatever isn't finished. */
  const isStill = (note: Note) =>
    !note.thrownAwayAt &&
    !isFinished(note) &&
    (note.kind === "broken" || !findKind("broken"));

  /** What isn't done and is for whoever is signed in. What has a time comes first. */
  function getYours() {
    const mine = notes.filter(
      (note) => note.for === me.id && !note.thrownAwayAt && !isFinished(note),
    );
    const time = ({ due }: Note) => (due ? Date.parse(due) : Infinity);
    return mine.toSorted((a, b) =>
      time(a) < time(b) ? -1 : time(a) > time(b) ? 1 : 0,
    );
  }

  /** With their hours today, seen from now. */
  function withToday(person: Person): Person {
    const shift = shifts.find((each) => each.person === person.id);
    if (!shift) return person;
    const { from, until } = shift;
    const time = getNow().slice(11, 16);
    return {
      ...person,
      today: { from, until, isOn: time >= from && time < until },
    };
  }

  /** What somebody did with a note. */
  function getDone(note: Kept, id: PersonId): PersonPage["lately"] {
    const { title } = note;
    const about = { note: { id: note.id, title } };
    return [
      ...(note.by === id
        ? [
            {
              ...about,
              id: note.id,
              at: note.writtenAt,
              did: "wrote" as const,
              words: note.text || undefined,
            },
          ]
        : []),
      ...note.entries
        .filter(
          ({ by, isSystem, isClosing }) =>
            by === id && (!isSystem || isClosing),
        )
        .map((entry) => ({
          ...about,
          id: entry.id,
          at: entry.at,
          did: entry.isSystem ? ("closed" as const) : ("answered" as const),
          words: entry.isSystem ? undefined : entry.text,
        })),
    ];
  }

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
    getMe: () => ({
      ok: true,
      data: { ...me, place: { ...here, owner: toRef("p1") } },
    }),

    getPeople: () => ({ ok: true, data: people.map(withToday) }),

    getPerson: (id) => {
      const person = byId.get(id);
      if (!person) return no("not-found");
      const there = notes.filter((note) => !note.thrownAwayAt);
      return {
        ok: true,
        data: {
          person: withToday(person),
          open: there
            .filter((note) => note.for === id && !isFinished(note))
            .map(toRow),
          lately: there
            .flatMap((note) => getDone(note, id))
            .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
            .slice(0, 20),
        },
      };
    },

    getWeek: (monday) => {
      if (!may(me, "see-week")) return no("not-allowed");
      const now = getNow();
      const running = getMonday(nightOf({ writtenAt: now }));
      return {
        ok: true,
        data: countWeek(
          notes,
          // A week that hasn't begun has nothing to show.
          monday && monday < running ? monday : running,
          { ...app, ...here, now },
        ),
      };
    },

    getSettings: () => ({
      ok: true,
      data: {
        ...own,
        place: may(me, "change-place")
          ? {
              name: here.name,
              nightEndsAt: here.nightEndsAt,
              thrownAway: notes.filter(({ thrownAwayAt }) => thrownAwayAt)
                .length,
            }
          : undefined,
      },
    }),

    getCounts: () => {
      const night = nightOf({ writtenAt: getNow() });
      return {
        ok: true,
        data: {
          today: notes.filter(
            (note) =>
              nightOf(note) === night &&
              !note.thrownAwayAt &&
              toRow(note).readAt === undefined,
          ).length,
          still: notes.filter(isStill).length,
        },
      };
    },

    getToday: () => {
      const night = nightOf({ writtenAt: getNow() });
      const there = notes.filter((note) => !note.thrownAwayAt);
      return {
        ok: true,
        data: {
          day: night,
          notes: there.filter((note) => nightOf(note) === night).map(toRow),
          still: there.filter(isStill).map(toRow),
          yours: getYours().map(toRow),
          on: shifts
            .filter(({ person }) => byId.has(person))
            .map(({ person, ...times }) => ({
              person: toRef(person),
              ...times,
            })),
          nightPerson: toRef("p1"),
          start: notes.length === 0 ? { ...isReady } : undefined,
        },
      };
    },

    getNotes: (asked) => {
      const known = (id?: PersonId) => (id && byId.has(id) ? id : undefined);
      const query = { ...asked, by: known(asked.by), for: known(asked.for) };
      const { found, counts } = search(query);
      const { perPage } = app;
      const pages = Math.max(Math.ceil(found.length / perPage), 1);
      const page = Math.min(query.page, pages);
      if (query.sort === "written") found.reverse();
      if (query.sort.endsWith("title")) {
        found.sort((a, b) => inOrder.compare(a.title, b.title));
        if (query.sort === "-title") found.reverse();
      }
      return {
        ok: true,
        data: {
          query: { ...query, page },
          notes: found.slice((page - 1) * perPage, page * perPage).map(toRow),
          found: found.length,
          total: notes.filter(({ thrownAwayAt }) => !thrownAwayAt).length,
          pages,
          perPage,
          counts,
          people: people.map(({ id }) => toRef(id)),
        },
      };
    },

    getFound: (words) => {
      const { found } = search({ q: words });
      const asked = words.toLowerCase().split(/\s+/);
      return {
        ok: true,
        data: {
          notes: found.slice(0, 5).map(({ id, title, writtenAt, by }) => ({
            id,
            title,
            writtenAt,
            by: toRef(by),
          })),
          people: people
            .filter(({ name, does }) => {
              const text = `${name} ${does}`.toLowerCase();
              return asked.every((word) => text.includes(word));
            })
            .slice(0, 5)
            .map(({ id, name, does }) => ({ id, name, does })),
        },
      };
    },

    getWriters: (ids) => {
      const writers = ids.map((id) => find(id)?.by);
      return writers.every((writer) => writer !== undefined)
        ? { ok: true, data: writers }
        : no("not-found");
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

    addNote: ({ words, kind, urgent, for: forWhom }, key) =>
      write(() => {
        const made = key && sent.get(key);
        if (made) return { ok: true, data: { id: made } };
        if (forWhom && !byId.has(forWhom)) return no("invalid");
        count += 1;
        const id = `n${318 + count}`;
        notes.unshift({
          ...splitWords(words),
          id,
          kind,
          status: getFirst(kind),
          urgent,
          by: me.id,
          for: forWhom,
          writtenAt: tick(),
          readBy: [],
          entries: [],
        });
        if (key) sent.set(key, id);
        return { ok: true, data: { id } };
      }),

    addAnswer: (id, text, key) =>
      write(() => {
        const note = find(id);
        if (!note) return no("not-found");
        const made = note.entries.find((entry) => entry.id === sent.get(key));
        const entry = made ?? addEntry(note, { at: tick(), by: me.id, text });
        if (key) sent.set(key, entry.id);
        return { ok: true, data: { ...entry, by: toRef(me.id) } };
      }),

    markRead: (ids) =>
      write(() => {
        const found = findAll(ids);
        if (!found) return no("not-found");
        const unread = found.filter((note) => toRow(note).readAt === undefined);
        if (unread.length === 0) return done;
        const at = tick();
        for (const note of unread)
          note.readBy = [...note.readBy, { person: me.id, at }];
        return done;
      }),

    change: (id, { words, kind, status, from, for: forWhom }) =>
      write(() => {
        const note = find(id);
        if (!note) return no("not-found");
        if (forWhom && !byId.has(forWhom)) return no("invalid");
        const next = words === undefined ? undefined : splitWords(words);
        const isSaid = next?.title === note.title && next.text === note.text;
        const isFor = (note.for ?? null) === (forWhom ?? null);
        // Somebody else was faster, or the same button was pressed twice.
        if (
          (status && status !== note.status && from.status !== note.status) ||
          (next && !isSaid && from.words !== joinWords(note)) ||
          (kind && kind !== note.kind && from.kind !== (note.kind ?? null)) ||
          (forWhom !== undefined && !isFor && from.for !== (note.for ?? null))
        )
          return no("moved");
        const at = tick();
        const name = getFirstName(me.name);
        const say = (text: string, isClosing = false) =>
          addEntry(note, {
            at,
            by: me.id,
            text: `${name} ${text}`,
            isSystem: true,
            isClosing,
          });
        if (next && !isSaid) {
          Object.assign(note, next);
          say("changed the words.");
        }
        if (kind && kind !== note.kind) {
          note.status = getStatusIn(kind, note);
          note.kind = kind;
          say(`put it under “${findKind(kind)?.label}”.`);
        }
        if (forWhom !== undefined && !isFor) {
          note.for = forWhom ?? undefined;
          say(
            forWhom
              ? `gave it to ${getFirstName(findPerson(forWhom).name)}.`
              : "gave it to everybody.",
          );
        }
        if (status && status !== note.status) {
          const isBack = getBefore(note)?.id === status;
          note.status = status;
          say(getSaid(note, isBack), isFinished(note));
        }
        return done;
      }),

    throwAway: (ids) =>
      write(() => {
        const found = findAll(ids);
        if (!found) return no("not-found");
        const at = tick();
        for (const note of found) note.thrownAwayAt ??= at;
        return done;
      }),

    bringBack: (ids) =>
      write(() => {
        const found = findAll(ids);
        if (!found) return no("not-found");
        for (const note of found) delete note.thrownAwayAt;
        return done;
      }),

    deleteThrownAway: (count) =>
      write(() => {
        const kept = notes.filter(({ thrownAwayAt }) => !thrownAwayAt);
        // More have been thrown away since, and nobody asked about those.
        if (notes.length - kept.length !== count) return no("invalid");
        notes.splice(0, notes.length, ...kept);
        return done;
      }),

    saveSettings: (change) =>
      write(() => {
        if (change.you) {
          own.you = change.you;
          const { name, phone } = change.you;
          Object.assign(me, { name, phone: phone || undefined });
        }
        if (change.night) own.night = change.night;
        if (change.place) {
          Object.assign(here, change.place);
          isReady.hasNight = true;
        }
        return done;
      }),

    // Nobody is written to. The page says so.
    invite: () =>
      write(() => {
        isReady.hasSomebody = true;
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

/** The example knows by itself who is asking. */
export function toData({ getMe, ...questions }: Api): Data {
  const asked = Object.entries(questions).map(([name, answer]) => [
    name,
    (_: Me, ...given: unknown[]) =>
      (answer as (...given: unknown[]) => unknown)(...given),
  ]);
  return { ...Object.fromEntries(asked), getMe };
}
