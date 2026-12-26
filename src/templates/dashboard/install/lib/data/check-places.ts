import { Socket, type NetConnectOpts } from "node:net";
import { app } from "../app";
import { thrownAway as away } from "../statuses";
import { joinWords } from "../words";
import type { Data } from "./api";
import { answers } from "./fields";
import { Refusal } from "./refuse";
import type { Me, NoteQuery, Result } from "./types";

/* What two-places.test.ts asks. It knows no function by heart: whatever the door
   has is tried, so a new one is tried too. */

type Name = keyof typeof answers;

const isLocalHost = (host: string) =>
  /^(localhost|.+\.localhost|127(\.\d{1,3}){3}|::1)$/i.test(
    host.replace(/^\[|\]$/g, ""),
  );

/** Stops before anything is asked if the data isn't on this computer. */
export function refuseUnlessLocal(address: string | undefined) {
  const refuse = (why: string): never => {
    throw new Error(`${why} This test writes, so it only runs on a copy here.`);
  };
  if (!address) return refuse("Nothing says where the data is.");
  // A file, but not one on another computer.
  if (/^(file:)?(\.{1,2}\/|\/(?!\/)|[a-z]:[\\/])/i.test(address)) return;
  if (!URL.canParse(address)) return refuse("That isn't an address.");
  const { protocol, hostname, searchParams } = new URL(address);
  if (protocol === "file:" && hostname === "") return;
  // Postgres takes a host from behind the "?" before any other.
  const hosts = [
    hostname,
    ...searchParams.getAll("host"),
    ...searchParams.getAll("hostaddr"),
  ];
  if (!hosts.every(isLocalHost)) refuse("The data isn't on this computer.");
}

/**
 * From here on nothing in this process connects to another computer, whatever
 * lib/data/own.ts asks for. Gives back what ends it.
 */
export function stayLocal() {
  const { connect } = Socket.prototype;
  Socket.prototype.connect = function (this: Socket, ...given: unknown[]) {
    // Node hands its own calls over as one list.
    const [first, second] = Array.isArray(given[0]) ? given[0] : given;
    const { host, path } = (
      typeof first === "object" && first !== null
        ? first
        : { host: typeof second === "string" ? second : undefined }
    ) as NetConnectOpts & { host?: string; path?: string };
    if (!path && host && !isLocalHost(host))
      throw new Error("This test only connects to this computer.");
    return Reflect.apply(connect, this, given);
  } as typeof connect;
  return () => {
    Socket.prototype.connect = connect;
  };
}

/** Every text in it, however deep. */
function getTexts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(getTexts);
}

const all: NoteQuery = { sort: "-written", page: 1 };
const getWords = ({ title = "", text = "" }) => ({ title, text });
const isQuestion = (name: string) => name.startsWith("get");

/**
 * Tries everything as somebody from the second place, with what belongs to the
 * first. Gives back what went wrong, in words, and nothing if all is well.
 */
export async function checkPlaces(data: Data, first: Me, second: Me) {
  const wrong = new Set<string>();
  const names = Object.keys(answers) as Name[];

  async function ask(me: Me, name: Name, given: unknown[]) {
    const answer = data[name] as (
      me: Me,
      ...given: unknown[]
    ) => Promise<Result<unknown>>;
    try {
      return await answer(me, ...given);
    } catch (error) {
      // As the door reads it.
      const problem = error instanceof Refusal ? error.problem : "failed";
      return { ok: false, problem } as const;
    }
  }

  async function getRows(me: Me, name: "getNotes" | "getPeople") {
    const answer = await ask(me, name, name === "getNotes" ? [all] : []);
    if (!answer.ok) return [];
    const rows =
      name === "getNotes"
        ? (answer.data as { notes: object[] }).notes
        : (answer.data as object[]);
    return rows as {
      id: string;
      title?: string;
      text?: string;
      kind?: string | null;
      status: string;
      for?: { id: string } | null;
    }[];
  }
  /** What only the first place has. */
  async function getOnlyFirst(name: "getNotes" | "getPeople") {
    const others = new Set((await getRows(second, name)).map(({ id }) => id));
    return (await getRows(first, name)).filter(({ id }) => !others.has(id));
  }
  // The first kind that has a status, and one that it isn't under.
  const kind = app.kinds.find((each) => !each.isOnlyToKnow)?.id;
  const addNote = (me: Me, words: string) =>
    ask(me, "addNote", [{ words, kind, urgent: true }]);

  if ((await getOnlyFirst("getNotes")).length < 2) {
    await addNote(first, "One of the first place.");
    await addNote(first, "Another one of the first place.");
  }
  const notes = await getOnlyFirst("getNotes");
  const people = (await getOnlyFirst("getPeople")).filter(
    ({ id }) => id !== second.id,
  );
  if (first.place.id === second.place.id)
    return ["Both people are in the same place."];
  if (notes.length < 2)
    return ["getNotes, addNote: no two notes that only the first place has."];
  if (people.length === 0)
    return ["getPeople: nobody who is only in the first place."];
  const [{ id: note }, { id: thrownAway }] = notes;
  const [{ id: person }] = people;
  await ask(first, "throwAway", [[thrownAway]]);
  const thrown = await ask(first, "getNotes", [{ ...all, status: away }]);
  const count = thrown.ok ? (thrown.data as { found: number }).found : 1;
  const mine = await addNote(second, "Of the second place.");
  const own = mine.ok ? (mine.data as { id: string }).id : undefined;

  /** What is tried with the first place's things. */
  const [{ status: from }] = notes;
  const status = app.statuses.find(({ id }) => id !== from)?.id;
  const otherKind = app.kinds.find(({ id }) => id !== notes[0].kind)?.id;
  const place = { name: "Taken over", nightEndsAt: "04:00" };
  const night = { broken: false, questions: true, from: "03:00" };
  const tries: { [Key in Name]?: unknown[][] } = {
    getNotes: [
      [all],
      [{ ...all, by: person }],
      [{ ...all, for: person }],
      [{ ...all, status: away }],
      [{ ...all, q: notes[0].title }],
    ],
    addNote: [[{ words: "Hello.", kind, urgent: false, for: person }]],
    addAnswer: [[note, "Hello."]],
    change: [
      // As it is there, so that only the place can be what stops it.
      [
        note,
        {
          words: "Taken over.",
          from: { words: joinWords(getWords(notes[0])) },
        },
      ],
      ...(otherKind
        ? [[note, { kind: otherKind, from: { kind: notes[0].kind ?? null } }]]
        : []),
      [note, { status, from: { status: from } }],
      [note, { for: null, from: { for: notes[0].for?.id ?? null } }],
      ...(own ? [[own, { for: person, from: { for: null } }]] : []),
    ],
    bringBack: [[[thrownAway]]],
    deleteThrownAway: [[count]],
    saveSettings: [[{ place }], [{ night }]],
    // Nobody can have this address. It isn't tried with a real one.
    invite: [["nobody@two-places.invalid", "member"]],
  };
  for (const name of ["getWriters", "markRead", "throwAway"] as const)
    tries[name] = [[[note]], ...(own ? [[[own, note]]] : [])];
  tries.getNote = [[note], [thrownAway]];
  tries.getPerson = [[person]];
  for (const name of ["getCounts", "getToday", "getPeople", "getWeek"] as const)
    tries[name] = [[]];
  tries.getSettings = [[]];
  // By the words of a note, which are only in the first place.
  tries.getFound = [[notes[0].title]];
  /** Not known here, so it is tried with whatever it could take. */
  const guesses = [
    [],
    ...[note, person].flatMap((id) => [[id], [[id]], [id, "Hello."], [id, {}]]),
  ];

  /** All that somebody can see, without the time it is. */
  async function look(me: Me, note?: string, person?: string) {
    const seen = new Map<Name, string>();
    for (const name of names.filter(isQuestion)) {
      const given: unknown[][] =
        name === "getNote"
          ? [[note]]
          : name === "getWriters"
            ? [[[note]]]
            : name === "getPerson"
              ? [[person]]
              : name === "getFound"
                ? tries.getFound!
                : name === "getNotes"
                  ? [[all], [{ ...all, status: away }]]
                  : tries[name]
                    ? [[]]
                    : [[], [note], [person]];
      const said = [];
      for (const one of given) said.push(await ask(me, name, one));
      seen.set(
        name,
        JSON.stringify(said, (key, value) =>
          key === "now" ? undefined : value,
        ),
      );
    }
    return seen;
  }
  const getChanged = (before: Map<Name, string>, after: Map<Name, string>) =>
    names.filter((name) => before.get(name) !== after.get(name));

  // What the first place does is nothing to the second.
  let before = await look(second, own, second.id);
  await addNote(first, "New in the first place.");
  await ask(first, "saveSettings", [
    { place: { name: "The first place", nightEndsAt: "07:00" } },
  ]);
  for (const name of getChanged(before, await look(second, own, second.id)))
    wrong.add(`${name}: shows the second place what the first one did.`);

  /** Nothing of this may be in an answer to the second place. */
  const secrets = new Set([
    ...getTexts(notes.map(({ id, title, text }) => [id, title, text])),
    ...people.map(({ id }) => id),
  ]);
  for (const row of [
    ...(await getRows(second, "getNotes")),
    ...(await getRows(second, "getPeople")),
  ])
    for (const text of getTexts(row)) secrets.delete(text);
  secrets.delete("");

  before = await look(first, note, person);
  for (const name of names) {
    let worksWithout = false;
    for (const given of tries[name] ?? guesses) {
      const answer = await ask(second, name, given);
      const told = getTexts(given);
      const hasForeign = told.some((text) =>
        [note, person, thrownAway].includes(text),
      );
      if (answer.ok) {
        if (given.length === 0) worksWithout = true;
        // Asking only for what somebody wrote is a filter, and finds nothing.
        else if (hasForeign && name !== "getNotes" && !worksWithout)
          wrong.add(`${name}: takes an id from the first place.`);
        const shown = getTexts(answer.data).some(
          (text) => secrets.has(text) && !told.includes(text),
        );
        if (shown) wrong.add(`${name}: shows something of the first place.`);
      } else if (
        answer.problem !== "not-found" &&
        hasForeign &&
        tries[name] &&
        // The note is their own, and only the person isn't.
        !(name === "addNote" || given[0] === own)
      )
        wrong.add(
          `${name}: says "${answer.problem}" and not "not-found" to an id from the first place.`,
        );
      const after = await look(first, note, person);
      if (getChanged(before, after).length > 0)
        wrong.add(`${name}: changes something in the first place.`);
      before = after;
    }
  }
  return [...wrong];
}
