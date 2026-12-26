import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { fileURLToPath } from "node:url";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

/* What must never happen in the dashboard, and that its figures are counted. */

const install = "../templates/dashboard/install";
const lib = `${install}/lib`;
const { createExample, toApi, toData } = await import(`${lib}/data/example.ts`);
const { chooseData, createDoor } = await import(`${lib}/data/door.ts`);
const { own } = await import(`${lib}/data/own.ts`);
const { leftOut, notBuilt, refuse } = await import(`${lib}/data/refuse.ts`);
const { getHas, hasPage } = await import(`${lib}/data/has.ts`);
const { createChanges, readNoteForm } = await import(`${lib}/changes.ts`);
const { getNotesPath, readQuery, readWeek } = await import(`${lib}/query.ts`);
const { joinWords, splitWords } = await import(`${lib}/words.ts`);
const { getNight } = await import(`${lib}/dates.ts`);
const { may } = await import(`${lib}/may.ts`);
const { app } = await import(`${lib}/app.ts`);
const { readAddress, readSent } = await import(`${lib}/query.ts`);
const { checkPlaces, refuseUnlessLocal, stayLocal } = await import(
  `${lib}/data/check-places.ts`
);
await import(`${lib}/data/two-places.test.ts`);
const { getLeftovers } = await import(`${lib}/leftovers.ts`);
const { readLines } = await import(`${lib}/read-lines.ts`);

const { NODE_ENV } = process.env;
afterEach(() => {
  mock.restoreAll();
  delete globalThis.exampleNotes;
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = NODE_ENV;
});

const next = {
  "next/link": `export default function Link({ onNavigate, ...props }) {
    return <a {...props} />;
  }`,
  "next/navigation": `export const useRouter = () => ({});
    export const usePathname = () => globalThis.path ?? "/today";
    export const useSearchParams = () => new URLSearchParams();
    export const unstable_rethrow = () => {};
    export const redirect = (to) => { throw new Error("leads to " + to); };`,
  "next/cache": `export const refresh = () => {};`,
  "next/server": `export const connection = async () => {};`,
  "server-only": "",
};

function run(code, standIns = {}) {
  const made = bundle(code, { ...next, ...standIns });
  new Function("require", made)(createRequire(import.meta.url));
}

run(`
  import { renderToString } from "react-dom/server";
  import { AppFrame } from "@/templates/dashboard/install/components/app/app-frame";
  import { TodayPage } from "@/templates/dashboard/install/components/app/today-page";
  import { NotesPage } from "@/templates/dashboard/install/components/app/notes-page";
  import { NotePage } from "@/templates/dashboard/install/components/app/note-page";
  import { NewNotePage } from "@/templates/dashboard/install/components/app/note-form";
  import { PeoplePage } from "@/templates/dashboard/install/components/app/people-page";
  import { PersonPage } from "@/templates/dashboard/install/components/app/person-page";
  import { WeekPage } from "@/templates/dashboard/install/components/app/week-page";
  import { SettingsPage } from "@/templates/dashboard/install/components/app/settings-page";
  import { app } from "@/templates/dashboard/install/lib/app";
  globalThis.drawnApp = app;
  const pages = { TodayPage, NotesPage, NotePage, NewNotePage, PeoplePage,
    PersonPage, WeekPage, SettingsPage };
  const nothing = async () => ({ ok: true });
  const actions = { findNotes: nothing, markRead: nothing, addAnswer: nothing, change: nothing,
    throwAway: nothing, bringBack: nothing, deleteThrownAway: nothing,
    saveSettings: nothing, invite: nothing, sendNote: async () => ({}) };
  globalThis.drawPage = (name, result, me, has = globalThis.everything) => {
    const Page = pages[name];
    return renderToString(
      <AppFrame me={me} actions={actions} has={has}><Page result={result} /></AppFrame>
    );
  };
  globalThis.drawFrame = () => renderToString(<AppFrame />);
`);
const { drawPage, drawFrame, drawnApp } = globalThis;
globalThis.everything = getHas(toData(toApi(createExample())));
const toText = (html) =>
  html.replaceAll("<!-- -->", "").replaceAll(/<[^>]*>/g, "\n");

const normal = readQuery({});
const example = createExample();
const me = example.getMe().data;
const answers = {
  TodayPage: example.getToday(),
  NotesPage: example.getNotes(normal),
  NotePage: example.getNote("n318"),
  NewNotePage: example.getPeople(),
  PeoplePage: example.getPeople(),
  PersonPage: example.getPerson("p3"),
  WeekPage: example.getWeek(),
  SettingsPage: example.getSettings(),
};
const problems = [
  "not-found",
  "not-allowed",
  "signed-out",
  "read-only",
  "invalid",
  "offline",
  "moved",
  "unsure",
  "failed",
];

test("the bar for made-up data is on every page in every state", () => {
  const bar = /Example data\. The people and the notes are made up\./;
  assert.match(toText(drawFrame()), bar, "before anybody is known");
  for (const [page, result] of Object.entries(answers)) {
    assert.match(toText(drawPage(page, result, me)), bar, page);
    assert.match(toText(drawPage(page, undefined, me)), bar, `${page} loads`);
    for (const problem of problems) {
      const html = drawPage(page, { ok: false, problem }, me);
      assert.match(toText(html), bar, `${page}, ${problem}`);
    }
  }
});

test("nothing but lib/setup.ts takes the bar away", () => {
  const source = readFileSync(
    new URL(`${install}/components/app/example-bar.tsx`, import.meta.url),
    "utf8",
  );
  assert.match(source, /function ExampleBar\(\) \{/, "it takes no props");
  assert.doesNotMatch(source, /button|onClick|useState|storage/i);
});

test("no address in the app holds a name, an email or a phone number", () => {
  const people = example.getPeople().data;
  const secrets = [
    ...people.flatMap(({ name, phone }) => [
      ...name.toLowerCase().split(" "),
      phone.replaceAll(/\D/g, "").slice(-7),
    ]),
    "@",
  ];
  const pages = [
    ...Object.entries(answers).map(([page, result]) =>
      drawPage(page, result, me),
    ),
    ...example
      .getNotes({ ...normal, status: "done" })
      .data.notes.map(({ id }) =>
        drawPage("NotePage", example.getNote(id), me),
      ),
    ...people.map(({ id }) =>
      drawPage("PersonPage", example.getPerson(id), me),
    ),
    ...["first", "quiet", "done"].flatMap((fullness) => {
      const other = createExample({ fullness });
      return [
        drawPage("TodayPage", other.getToday(), other.getMe().data),
        drawPage("PeoplePage", other.getPeople(), other.getMe().data),
      ];
    }),
  ];
  const links = pages.flatMap((html) =>
    [...html.matchAll(/(?:href|action)="([^"]*)"/g)].map(([, href]) => href),
  );
  assert.ok(links.length > 100);
  for (const href of links) {
    // These don't open a page.
    if (/^(tel|mailto):/.test(href)) continue;
    const said = decodeURIComponent(href).toLowerCase();
    for (const secret of secrets)
      assert.ok(!said.includes(secret), `${href} holds ${secret}`);
  }
});

test("a note that wasn't saved gives the words back", async () => {
  mock.method(console, "error", () => {});
  const words = "The scale is off.\nBy four grams.";
  const form = new FormData();
  form.set("words", words);
  form.set("kind", "broken");
  form.set("for", "p3");
  form.append("urgent", "on");
  globalThis.testApi = {
    ...toApi(example),
    addNote: async () => ({ ok: false, problem: "failed" }),
  };
  const actions = loadActions();
  const values = { words, kind: "broken", for: "p3", urgent: true };
  assert.deepEqual(await actions.sendNote({}, form), {
    problem: "failed",
    fields: undefined,
    values,
  });
  assert.deepEqual(readNoteForm(form), values);
  // An answer that never comes is the same as one that says no.
  globalThis.testApi.addNote = async () => {
    throw new Error(words);
  };
  assert.equal((await loadActions().sendNote({}, form)).values.words, words);
});

test("a form that nobody could have filled in gets an answer, not an error", async () => {
  globalThis.testApi = toApi(createExample());
  const actions = loadActions();
  for (const sent of ["n318", null, undefined, {}, ["n318"], { get: 1 }]) {
    const answer = await actions.sendNote({}, sent);
    assert.equal(answer.problem, "invalid", JSON.stringify(sent));
  }
});

/** The real actions behind the real door, with `testApi` as somebody's own data. */
function loadActions(setup = `{ data: "own", signIn: "elsewhere" }`) {
  globalThis.testData = globalThis.testApi && toData(globalThis.testApi);
  run(
    `import * as actions from "@/templates/dashboard/install/lib/actions";
     import { api } from "@/templates/dashboard/install/lib/data/index";
     globalThis.loaded = { ...actions };
     globalThis.door = api;`,
    {
      "../setup": `export const setup = ${setup};`,
      "./own": `export const own = globalThis.testData;`,
    },
  );
  return globalThis.loaded;
}

const text = (words) => {
  const form = new FormData();
  form.set("words", words);
  form.set("kind", "to-know");
  return form;
};
/** Something for each action. A new one without a line here fails the test. */
const calls = {
  findNotes: [normal],
  find: ["freezer"],
  markRead: [["n318"]],
  addAnswer: ["n318", "Seen it."],
  change: [
    "n318",
    { words: "Freezer two is fine.", from: { words: "Freezer two." } },
  ],
  throwAway: [["n318"]],
  bringBack: [["n318"]],
  sendNote: [{}, text("Hello.")],
  deleteThrownAway: [1],
  saveSettings: ["place", { name: "Pier Nine", nightEndsAt: "05:00" }],
  invite: ["ada@example.com", "member"],
};

/** What a function of the door can be asked with. */
const getGiven = (name) =>
  ({
    getNotes: [normal],
    getNote: ["n318"],
    getFound: ["freezer"],
    getPerson: ["p3"],
    getWriters: [["n318"]],
    addNote: [{ words: "Hello.", kind: "to-know", urgent: false }],
    saveSettings: [{ place: { name: "Pier Nine", nightEndsAt: "05:00" } }],
  })[name] ??
  calls[name] ??
  [];

test("own data without a login answers nothing on a live address", async () => {
  mock.method(console, "warn", () => {});
  process.env.NODE_ENV = "production";
  globalThis.testApi = toApi(createExample());
  const setup = `{ data: "own", signIn: "none" }`;
  const actions = loadActions(setup);
  for (const [name, ask] of Object.entries(globalThis.door)) {
    const answer = await ask(...getGiven(name));
    assert.deepEqual(answer, { ok: false, problem: "signed-out" }, name);
  }
  assert.deepEqual(Object.keys(actions).sort(), Object.keys(calls).sort());
  for (const [name, act] of Object.entries(actions)) {
    const answer = await act(...calls[name]);
    assert.equal(answer.problem, "signed-out", name);
  }
  process.env.NODE_ENV = "development";
  loadActions(setup);
  assert.ok((await globalThis.door.getNote("n318")).ok, "while developing");
});

/** Somebody's own data where no function looks at who is asking. */
function forget(getMe) {
  const asked = [];
  const data = toData(toApi(createExample({ meId: "p1" })));
  const own = Object.fromEntries(
    Object.entries(data).map(([name, answer]) => [
      name,
      async (...given) => {
        asked.push([name, ...given]);
        return answer(...given);
      },
    ]),
  );
  return { asked, own: { ...own, getMe } };
}

test("the door is shut even if no function in own.ts asks who it is", async () => {
  const refusals = {
    "signed-out": async () => ({ ok: false, problem: "signed-out" }),
    failed: notBuilt,
  };
  for (const [problem, getMe] of Object.entries(refusals))
    for (const signIn of ["own", "elsewhere"])
      for (const isLive of [true, false]) {
        const { asked, own } = forget(getMe);
        const data = chooseData({ data: "own", signIn }, isLive, { own });
        const { api } = createDoor(data);
        assert.deepEqual(Object.keys(api).sort(), Object.keys(own).sort());
        for (const [name, ask] of Object.entries(api)) {
          const answer = await ask("n318");
          assert.deepEqual(answer, { ok: false, problem }, `${name} ${signIn}`);
        }
        assert.deepEqual(asked, []);
      }
});

test("whoever isn't really known is nobody", async () => {
  for (const said of [
    undefined,
    null,
    {},
    { ok: true },
    { ok: true, data: {} },
  ]) {
    const { asked, own } = forget(async () => said);
    const { api } = createDoor(own);
    for (const [name, ask] of Object.entries(api))
      assert.equal((await ask("n318")).ok, false, name);
    assert.deepEqual(asked, []);
  }
});

test("every function is told who is asking, and that is asked once", async () => {
  let times = 0;
  const { asked, own } = forget(async () => {
    times += 1;
    return { ok: true, data: me };
  });
  const { api, as } = createDoor(own);
  for (const [name, ask] of Object.entries(api)) {
    if (name === "getMe") continue;
    await ask(...getGiven(name));
    const [called, who] = asked.at(-1);
    assert.equal(called, name);
    assert.deepEqual(who, me, name);
  }
  // An action knows who it is already.
  times = 0;
  const changes = createChanges(api, { as });
  assert.ok((await changes.throwAway(["n318"])).ok);
  assert.equal(times, 1);
});

test("what own.ts throws stays inside, and only its kind is written down", async () => {
  const said = [];
  mock.method(console, "error", (...words) => said.push(words.join(" ")));
  // As a database says it: the row and what was asked for are in it.
  class DatabaseError extends Error {
    name = "DatabaseError";
    detail = "Key (email)=(ada@example.com) already exists.";
    parameters = ["ada@example.com"];
  }
  const breaks = async () => {
    throw new DatabaseError("duplicate key ada@example.com");
  };
  const breaksAtOnce = () => {
    throw new DatabaseError();
  };
  const failed = { ok: false, problem: "failed" };
  const names = Object.keys(own).filter((name) => name !== "getMe");
  const broken = Object.fromEntries(names.map((name) => [name, breaks]));
  const getMe = async () => ({ ok: true, data: { ...me, role: "owner" } });
  const { api } = createDoor({ ...broken, getMe });
  for (const name of names)
    assert.deepEqual(await api[name](...getGiven(name)), failed, name);
  assert.deepEqual(
    said.map((line) => JSON.parse(line)),
    names.map((event) => ({ level: "error", event, error: "DatabaseError" })),
  );
  for (const getMe of [breaks, breaksAtOnce]) {
    said.length = 0;
    const { api } = createDoor({ ...broken, getMe });
    assert.deepEqual(await api.getToday(), failed);
    assert.deepEqual(
      said.map((line) => JSON.parse(line).event),
      ["getMe"],
    );
  }
});

test("what Next.js throws itself goes on", async () => {
  const log = mock.method(console, "error", () => {});
  const signal = new Error("NEXT_REDIRECT");
  const leadsOn = async () => {
    throw signal;
  };
  const rethrow = (error) => {
    if (error === signal) throw error;
  };
  const known = async () => ({ ok: true, data: me });
  const ways = [
    { ...own, getMe: leadsOn },
    { ...own, getMe: known, getToday: leadsOn, markRead: leadsOn },
  ];
  for (const data of ways) {
    const { api, as } = createDoor(data, { rethrow });
    await assert.rejects(api.getToday(), signal);
    const changes = createChanges(api, { as, rethrow });
    await assert.rejects(changes.markRead(["n318"]), signal);
  }
  assert.equal(log.mock.callCount(), 0);
});

test("a refusal brings nothing along that a page doesn't show", async () => {
  mock.method(console, "error", () => {});
  const fields = { row: { passwordHash: "secret" }, words: "Too long." };
  const say = async (answer) => {
    const { api } = createDoor({
      ...own,
      getMe: async () => ({ ok: true, data: me }),
      getToday: async () => answer,
    });
    return api.getToday();
  };
  const problem = "failed";
  for (const answer of [
    { ok: false, problem, error: "the row 10.0.0.4" },
    { ok: false, problem, fields },
    { ok: false, problem: "duplicate key ada@example.com" },
    { ok: false, problem: "constructor" },
    { ok: false },
    "no",
  ])
    assert.deepEqual(await say(answer), { ok: false, problem });
  assert.deepEqual(await say({ ok: false, problem: "not-allowed", fields }), {
    ok: false,
    problem: "not-allowed",
  });
  // Only what is said about what somebody typed.
  assert.deepEqual(await say({ ok: false, problem: "invalid", fields }), {
    ok: false,
    problem: "invalid",
    fields: { words: "Too long." },
  });
});

test("an id that isn't one never gets as far as own.ts", async () => {
  const { asked, own } = forget(async () => ({ ok: true, data: me }));
  const { api } = createDoor(own);
  for (const id of ["a/../../admin?x=1", "..", "", "n 1", "%2e%2e", undefined])
    for (const name of ["getNote", "getPerson"])
      assert.deepEqual(await api[name](id), {
        ok: false,
        problem: "not-found",
      });
  assert.deepEqual(asked, []);
});

test("only what a type names gets through the door", async () => {
  // As a row with every column would have it, at every depth.
  const secret = "$2b$12$notforthebrowser";
  const spoil = (value) => {
    if (Array.isArray(value)) return value.map(spoil);
    if (typeof value !== "object" || value === null) return value;
    const inside = Object.entries(value).map(([key, one]) => [key, spoil(one)]);
    return { ...Object.fromEntries(inside), passwordHash: secret };
  };
  const plain = toApi(createExample({ meId: "p1" }));
  const spoilt = Object.fromEntries(
    Object.entries(plain).map(([name, ask]) => [
      name,
      async (...given) => {
        const answer = await ask(...given);
        return answer.ok
          ? { ...answer, data: spoil(answer.data) ?? { passwordHash: secret } }
          : answer;
      },
    ]),
  );
  const { api } = createDoor(toData(spoilt));
  const clean = createExample({ meId: "p1" });
  // The questions first: a change makes the two differ.
  const isQuestion = (name) => name.startsWith("get");
  const names = Object.keys(api);
  names.sort((a, b) => isQuestion(b) - isQuestion(a));
  for (const name of names) {
    const given = getGiven(name);
    const said = JSON.stringify(await api[name](...given));
    assert.ok(!said.includes(secret), name);
    // And nothing that a page needs is lost on the way.
    if (isQuestion(name))
      assert.equal(
        said.length,
        JSON.stringify(clean[name](...given)).length,
        name,
      );
  }
});

test("a number only gets out under a name that is known", async () => {
  const page = createExample().getNotes(normal).data;
  const spoil = (counts) => ({ ...counts, revenue: 120000 });
  const counts = {
    kind: spoil(page.counts.kind),
    status: spoil(page.counts.status),
    by: { ...page.counts.by, "ada@example.com": 3, "Ada Brandt": 2 },
    for: page.counts.for,
  };
  const { api } = createDoor({
    ...own,
    getMe: async () => ({ ok: true, data: me }),
    getNotes: async () => ({ ok: true, data: { ...page, counts } }),
  });
  assert.deepEqual((await api.getNotes(normal)).data.counts, page.counts);
});

test("a time that a database gives as a Date arrives as text", async () => {
  const time = "2027-06-14T06:40:00.000Z";
  const { note, ...rest } = createExample().getNote("n318").data;
  const answer = (writtenAt) =>
    createDoor({
      ...own,
      getMe: async () => ({ ok: true, data: me }),
      getNote: async () => ({
        ok: true,
        data: { ...rest, note: { ...note, writtenAt } },
      }),
    }).api.getNote("n318");
  const { data } = await answer(new Date(time));
  assert.equal(data.note.writtenAt, time);
  assert.match(toText(drawPage("NotePage", { ok: true, data }, me)), /23:40/);
  assert.equal((await answer(new Date("no"))).data.note.writtenAt, undefined);
});

/** Two kitchens. What is in `mixed` always asks the first one. */
function getKitchens(mixed = []) {
  const first = toApi(createExample({ meId: "p1" }));
  const second = toApi(createExample({ fullness: "first", placeId: "k2" }));
  const data = Object.fromEntries(
    Object.keys(first).map((name) => [
      name,
      (who, ...given) =>
        (who.place.id === "k1" || mixed.includes(name) ? first : second)[name](
          ...given,
        ),
    ]),
  );
  const owner = (id) => ({ ...me, id: "p1", place: { ...me.place, id } });
  return [data, owner("k1"), owner("k2")];
}

test("the test for two places sees each function that forgets the place", async () => {
  assert.deepEqual(await checkPlaces(...getKitchens()), []);
  for (const name of Object.keys(own)) {
    // An invitation leaves nothing behind that anybody could see.
    if (name === "getMe" || name === "invite") continue;
    const wrong = await checkPlaces(...getKitchens([name]));
    assert.ok(
      wrong.some((line) => new RegExp(`\\b${name}\\b`).test(line)),
      `${name}: ${wrong}`,
    );
  }
});

test("the test for two places knows what a function refuses by throwing", async () => {
  const [data, first, second] = getKitchens();
  const throwing = Object.fromEntries(
    Object.entries(data).map(([name, ask]) => [
      name,
      async (...given) => {
        const answer = await ask(...given);
        return answer.ok ? answer : refuse(answer.problem);
      },
    ]),
  );
  assert.deepEqual(await checkPlaces(throwing, first, second), []);
});

test("a function that nobody told that test about is tried too", async () => {
  const { answers } = await import(`${lib}/data/fields.ts`);
  const plans = {
    // Looks at the whole table.
    getPinned: async () => ({ ok: true, data: [{ id: "n318" }] }),
    // Takes any id.
    pin: async (_, id) =>
      typeof id === "string"
        ? { ok: true }
        : { ok: false, problem: "not-found" },
  };
  const refuses = async (who) =>
    who.place.id === "k1"
      ? { ok: true, data: [] }
      : { ok: false, problem: "not-found" };
  for (const [name, forgets] of Object.entries(plans)) {
    answers[name] = (value) => value;
    try {
      for (const [ask, isWrong] of [
        [forgets, true],
        [refuses, false],
      ]) {
        const [data, first, second] = getKitchens();
        const wrong = await checkPlaces(
          { ...data, [name]: ask },
          first,
          second,
        );
        const isNamed = wrong.some((line) => line.startsWith(`${name}:`));
        assert.equal(isNamed, isWrong, `${name}: ${wrong}`);
      }
    } finally {
      delete answers[name];
    }
  }
});

const elsewhere = [
  undefined,
  "",
  "company.test:5432/notes",
  "https://127.0.0.1.company.test/api",
  "https://localhost@company.test/api",
  "https://localhost/api?host=company.test",
  "https://localhost,company.test/api",
  "http://10.0.0.4/api",
  "//server/share/notes.db",
  "file://server/share/notes.db",
];
const here = [
  "http://localhost:4000/api",
  "http://127.0.0.1/api",
  "http://[::1]:4000/api",
  "file:./notes.db",
  "file:///C:/copies/notes.db",
  "./notes.db",
  "C:/copies/notes.db",
];

test("the test for two places only runs on data on this computer", async () => {
  for (const address of elsewhere)
    assert.throws(
      () => refuseUnlessLocal(address),
      /This test writes/,
      address,
    );
  for (const address of here) refuseUnlessLocal(address);
  // Whatever the address says, nothing gets out.
  const leave = stayLocal();
  try {
    const error = await fetch("http://192.0.2.1/").catch((error) => error);
    assert.match(
      String(error.cause ?? error),
      /only connects to this computer/,
    );
    const server = createServer((_, answer) => answer.end("here"));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    const answer = await fetch(`http://127.0.0.1:${port}`);
    assert.equal(await answer.text(), "here");
    server.closeAllConnections();
    server.close();
  } finally {
    leave();
  }
});

test("own data never falls back to the example", async () => {
  const made = () => assert.fail("the example was asked");
  for (const signIn of ["none", "own", "elsewhere"]) {
    for (const isLive of [true, false]) {
      const { api } = createDoor(
        chooseData({ data: "own", signIn }, isLive, { madeUp: made, own }),
      );
      const answer = await api.getToday();
      const isClosed = signIn === "none" && isLive;
      assert.equal(answer.problem, isClosed ? "signed-out" : "failed");
    }
  }
  assert.ok(Object.values(own).every((answer) => answer === notBuilt));
});

test("no action does anything for somebody without the right", async () => {
  // Tomas may write and answer, and only change what he wrote.
  const his = createExample({ meId: "p5" });
  globalThis.testApi = toApi(his);
  const actions = loadActions();
  const before = JSON.stringify(his.getNote("n318").data.note);
  for (const name of [
    "change",
    "throwAway",
    "bringBack",
    "deleteThrownAway",
    "saveSettings",
    "invite",
  ]) {
    const answer = await actions[name](...calls[name]);
    assert.deepEqual(
      answer,
      { ok: false, problem: "not-allowed", fields: undefined },
      name,
    );
  }
  // One that isn't his among those that are.
  const mixed = await actions.throwAway(["n314", "n318"]);
  assert.equal(mixed.problem, "not-allowed");
  for (const change of [
    { kind: "to-do", from: { kind: "broken" } },
    { for: null, from: { for: "p3" } },
    { status: "done", for: "p5", from: { status: "open", for: "p3" } },
  ]) {
    const answer = await actions.change("n318", change);
    assert.equal(answer.problem, "not-allowed", JSON.stringify(change));
  }
  assert.equal(JSON.stringify(his.getNote("n318").data.note), before);
  assert.ok((await actions.throwAway(["n314"])).ok, "his own");
  assert.ok(
    (
      await actions.change("n318", {
        status: "done",
        from: { status: "open" },
      })
    ).ok,
  );

  // Somebody who isn't signed in at all.
  const nobody = async () => ({ ok: false, problem: "signed-out" });
  globalThis.testApi = { ...toApi(createExample()), getMe: nobody };
  for (const [name, act] of Object.entries(loadActions())) {
    assert.equal((await act(...calls[name])).problem, "signed-out", name);
  }
});

test("a page leaves out the buttons that may not be used", () => {
  const his = createExample({ meId: "p5" });
  const html = drawPage("NotePage", his.getNote("n318"), his.getMe().data);
  assert.doesNotMatch(html, /aria-label="(More|For|Kind)"/);
  assert.match(html, /It’s fixed/);
  const roles = { owner: true, lead: true, member: false };
  for (const [role, isAllowed] of Object.entries(roles)) {
    assert.equal(may({ id: "p9", role }, "throw-away", "p1"), isAllowed, role);
    assert.ok(may({ id: "p1", role }, "change", "p1"), `${role}, own note`);
  }
});

test("what is sent is looked at before anything is done with it", async () => {
  const asked = [];
  const real = toApi(createExample());
  const changes = createChanges(
    Object.fromEntries(
      Object.entries(real).map(([name, answer]) => [
        name,
        (...given) => {
          if (!name.startsWith("get")) asked.push(name);
          return answer(...given);
        },
      ]),
    ),
  );
  for (const answer of await Promise.all([
    changes.markRead("n318"),
    changes.markRead([]),
    changes.markRead([{ $ne: null }]),
    changes.markRead(Array(101).fill("n318")),
    changes.throwAway(["../settings"]),
    changes.addAnswer("n318", "  "),
    changes.addAnswer("n318", "a".repeat(4001)),
    changes.addAnswer({ id: 1 }, "Hello"),
    changes.addNote(null),
    changes.addNote({ words: "Hello", kind: "constructor" }),
    changes.change("n318", null),
    changes.change("n318", {}),
    changes.change("n318", { by: "p2" }),
    changes.change("n318", {
      status: "thrown-away",
      from: { status: "open" },
    }),
    // Without what the page showed, two taps would be two steps.
    changes.change("n318", { status: "done" }),
    changes.deleteThrownAway(-1),
    changes.deleteThrownAway("all"),
    changes.saveSettings("place", null),
    changes.saveSettings("place", { name: "", nightEndsAt: "05:00" }),
    changes.saveSettings("place", { name: "Pier", nightEndsAt: "25:00" }),
    changes.saveSettings("__proto__", { name: "Pier" }),
    changes.saveSettings("you", { name: "M", phone: "x", email: "a@b.c" }),
    changes.saveSettings("you", { name: "M", phone: "", email: "marcus" }),
    changes.saveSettings("night", { broken: "on" }),
    changes.invite("ada@", "member"),
    changes.invite({ $ne: "" }, "member"),
    changes.invite("ada@example.com", "owner"),
  ])) {
    assert.equal(answer.ok, false);
    assert.equal(answer.problem, "invalid");
  }
  assert.deepEqual(asked, []);
});

test("the log names the action and the problem, never what was sent", async () => {
  const said = [];
  mock.method(console, "error", (...words) => said.push(words.join(" ")));
  const { api, as } = createDoor({
    ...toData(toApi(createExample())),
    addAnswer: async (_me, _id, words) => {
      throw new TypeError(words);
    },
    throwAway: async () => ({ ok: false, problem: "failed" }),
  });
  const changes = createChanges(api, { as });
  await changes.addAnswer("n318", "Odile's number is new.");
  await changes.throwAway(["n318"]);
  assert.deepEqual(
    said.map((line) => JSON.parse(line)),
    [
      { level: "error", event: "addAnswer", error: "TypeError" },
      { level: "error", event: "throwAway" },
    ],
  );
});

test("on a live address the example can only be read", async () => {
  process.env.NODE_ENV = "production";
  const actions = loadActions(`{ data: "example", signIn: "none" }`);
  const before = JSON.stringify(await globalThis.door.getToday());
  for (const [name, act] of Object.entries(actions)) {
    if (name.startsWith("find")) continue;
    // Marcus is signed in there, and these are for the owner.
    const isForOwner = ["deleteThrownAway", "saveSettings", "invite"].includes(
      name,
    );
    const problem = isForOwner ? "not-allowed" : "read-only";
    assert.equal((await act(...calls[name])).problem, problem, name);
  }
  const own = { broken: false, questions: false, from: "05:00" };
  assert.equal((await actions.saveSettings("night", own)).problem, "read-only");
  assert.equal(JSON.stringify(await globalThis.door.getToday()), before);
});

test("every figure of the example is counted from its notes", () => {
  const all = createExample();
  const { data } = all.getNotes(normal);
  assert.equal(data.total, 72);
  assert.deepEqual(data.counts.kind, {
    broken: 11,
    "to-do": 21,
    "to-know": 40,
  });
  const notes = [1, 2, 3].flatMap(
    (page) => all.getNotes({ ...normal, page }).data.notes,
  );
  assert.equal(new Set(notes.map(({ id }) => id)).size, 72);
  const nights = {};
  for (const { writtenAt } of notes) {
    const night = getNight(writtenAt.slice(0, 16), "12:00");
    nights[night] = (nights[night] ?? 0) + 1;
  }
  assert.deepEqual(
    Object.entries(nights)
      .sort()
      .slice(2)
      .map(([, count]) => count),
    [5, 4, 4, 3, 5, 6, 5, 4, 6, 5, 3, 7, 8, 5],
  );
  // The menu, the page of last night and the list say the same.
  const open = all.getNotes({ ...normal, kind: "broken", status: "open" }).data;
  assert.equal(open.found, 2);
  assert.equal(all.getCounts().data.still, 2);
  assert.equal(all.getToday().data.still.length, 2);
  const week = all.getWeek().data;
  assert.equal(week.still, 2);
  const shown = toText(drawPage("WeekPage", all.getWeek(), me));
  assert.match(shown, /38 notes left at night, .* 2 still broken\./);
  assert.equal(week.left, 38);
  assert.equal(week.leftBefore, 32);
  assert.deepEqual(
    week.nights.map(({ night, count }) => [night, count]),
    Object.entries(nights).sort().slice(2),
  );
  // One is fixed, and every place says so.
  all.change("n318", { status: "done", from: { status: "open" } });
  assert.equal(all.getCounts().data.still, 1);
  assert.equal(all.getToday().data.still.length, 1);
  assert.equal(all.getWeek().data.still, 1);
  all.change("n318", { status: "open", from: { status: "done" } });
  const unread = all.getToday().data.notes.filter(({ readAt }) => !readAt);
  assert.equal(all.getCounts().data.today, unread.length);
  // Every count beside a choice is what the choice shows.
  for (const kind of ["broken", "to-do", "to-know"]) {
    const { found, counts } = all.getNotes({ ...normal, kind, by: "p1" }).data;
    assert.equal(counts.kind[kind], found);
    assert.equal(counts.by.p1, found);
  }
});

test("the address of a list says all of it, and nothing it doesn't know", () => {
  const path =
    "/notes?q=freezer&kind=broken&status=open&by=p1&for=p3&sort=title&page=2";
  const read = (address) =>
    readQuery(Object.fromEntries(new URL(address, "http://a").searchParams));
  assert.equal(getNotesPath(read(path)), path);
  assert.equal(getNotesPath(read("/notes?q=&kind=&status=&by=")), "/notes");
  assert.equal(
    getNotesPath(
      read("/notes?kind=toString&status=x&by=a%20b&sort=by&page=-2&u=1"),
    ),
    "/notes",
  );
  const late = example.getNotes({ ...normal, page: 99, by: "p77" }).data;
  assert.equal(late.query.page, 3, "after the last page comes the last one");
  assert.equal(late.query.by, undefined);
  assert.equal(late.notes.length, 22);
});

test("the first line is the title, and nothing gets lost on the way", () => {
  assert.deepEqual(splitWords("  Out of boxes. \n\nBig ones too.\n"), {
    title: "Out of boxes.",
    text: "Big ones too.",
  });
  const long = "The mixer stopped and then it went on again ".repeat(9).trim();
  const { title, text } = splitWords(long);
  assert.ok(title.length <= 120);
  assert.equal(text, long);
  for (const words of ["One line", "Two\nlines", long])
    assert.equal(joinWords(splitWords(words)), words);
});

test("the example keeps what was done, in the order it was done", () => {
  const board = createExample();
  const { id } = board.addNote({
    words: "The scale is off.\nBy four grams.",
    kind: "broken",
    urgent: false,
    for: "p3",
  }).data;
  board.change(id, { status: "done", from: { status: "open" } });
  board.change(id, { status: "open", from: { status: "done" } });
  board.addAnswer(id, "Use the small one.");
  board.throwAway([id]);
  assert.equal(board.getNotes(normal).data.total, 72);
  board.bringBack([id]);
  assert.equal(board.getNotes(normal).data.total, 73);
  assert.deepEqual(
    board.getNote(id).data.history.map(({ text }) => text),
    [
      "By four grams.",
      "Marcus marked it as fixed.",
      "Marcus opened it again.",
      "Use the small one.",
    ],
  );
  const again = createExample().getNotes(normal).data;
  assert.equal(again.total, 72, "another example starts over");
});

test("no page on the server calls what only the browser has", () => {
  const app = new URL(`${install}/app/`, import.meta.url);
  for (const file of readdirSync(app, { recursive: true })) {
    if (!file.endsWith(".tsx")) continue;
    const code = readFileSync(new URL(file.replaceAll("\\", "/"), app), "utf8");
    // Next.js refuses to build a page that does.
    if (!code.startsWith('"use client"')) {
      assert.doesNotMatch(code, /getButtonClass|\buse[A-Z]\w*\(/, file);
    }
  }
});

test("made-up people are only in the example", () => {
  const words = /Odile|Marcus|Reyes|Priya|Tomas|555-01/;
  const folder = new URL(`${install}/`, import.meta.url);
  for (const file of readdirSync(folder, { recursive: true })) {
    if (!/\.tsx?$/.test(file) || /(example|leftovers)\.ts$/.test(file))
      continue;
    const code = readFileSync(
      new URL(file.replaceAll("\\", "/"), folder),
      "utf8",
    )
      .replaceAll(/\/\*[^]*?\*\//g, "")
      .replaceAll(/(?<!:)\/\/.*/g, "");
    assert.doesNotMatch(code, words, file);
  }
});

test("the week says which nights it is from, and never a zero for what isn't known", () => {
  const { data } = example.getWeek("2027-05-31");
  assert.deepEqual(data.period, { from: "2027-05-31", until: "2027-06-06" });
  assert.equal(data.isRunning, false);
  // Before the first note there is nothing to count.
  const early = example.getWeek("2026-10-05").data;
  assert.deepEqual(
    [early.left, early.readInTime, early.still],
    [null, null, null],
  );
  const shown = toText(drawPage("WeekPage", { ok: true, data: early }, me));
  assert.match(shown, /The count didn’t come through\./);
  assert.doesNotMatch(shown, /\b0 (notes|read|still)/);
  // A week that hasn't begun is the one that is running.
  assert.equal(example.getWeek("2030-01-07").data.period.from, "2027-06-07");
  assert.deepEqual(
    data.comesBack.map(({ thing, times }) => [thing, times]),
    [
      ["Oven one", 2],
      ["The mixer", 2],
      ["Freezer two", 2],
    ],
  );
  const read = (week) => readWeek({ week });
  assert.equal(read("2027-06-10"), "2027-06-07");
  assert.equal(read("2027-06-31"), undefined);
  assert.equal(read("today"), undefined);
  assert.equal(read(["2027-06-07"]), undefined);
});

test("the door itself keeps the week and the kitchen from whoever may not see them", async () => {
  const asked = (role) =>
    createDoor({
      ...toData(toApi(createExample({ meId: "p1" }))),
      getMe: async () => ({ ok: true, data: { ...me, role } }),
    }).api;
  assert.equal((await asked("member").getWeek()).problem, "not-allowed");
  assert.ok((await asked("lead").getWeek()).ok);
  assert.equal((await asked("lead").getSettings()).data.place, undefined);
  assert.ok((await asked("owner").getSettings()).data.place);
  const html = drawPage("WeekPage", { ok: false, problem: "not-allowed" }, me);
  assert.match(toText(html), /The week isn’t open to you\./);
});

test("the menu holds only what this person may open", () => {
  const priya = createExample({ meId: "p4" });
  const his = drawPage("PeoplePage", priya.getPeople(), priya.getMe().data);
  assert.doesNotMatch(his, /href="\/week"|Let somebody in/);
  assert.match(drawPage("PeoplePage", example.getPeople(), me), /"\/week"/);
});

test("deleting for good takes only as many as somebody was told", () => {
  const hers = createExample({ meId: "p1" });
  hers.throwAway(["n314", "n315"]);
  assert.equal(hers.getSettings().data.place.thrownAway, 2);
  assert.equal(hers.deleteThrownAway(1).problem, "invalid");
  assert.ok(hers.deleteThrownAway(2).ok);
  assert.equal(hers.getNote("n314").problem, "not-found");
  assert.equal(hers.getNotes(normal).data.total, 70);
});

test("a new place has one thing to do, and no zeros", () => {
  const other = createExample({ fullness: "first" });
  const who = other.getMe().data;
  const draw = (page, result) => toText(drawPage(page, result, who));
  const today = draw("TodayPage", other.getToday());
  assert.match(today, /Leave the first note\./);
  assert.match(today, /Let somebody in/);
  assert.match(draw("NotesPage", other.getNotes(normal)), /Nothing yet\./);
  const week = draw("WeekPage", other.getWeek());
  assert.match(week, /Come back after the first night\./);
  assert.doesNotMatch(week, /Notes left at night/);
  other.invite("ada@example.com", "member");
  assert.match(draw("TodayPage", other.getToday()), /Done\./);
  other.saveSettings({ place: { name: "Pier Nine", nightEndsAt: "05:00" } });
  assert.doesNotMatch(draw("TodayPage", other.getToday()), /Let somebody in/);
  assert.match(
    toText(drawPage("TodayPage", other.getToday(), other.getMe().data)),
    /Pier Nine/,
    "the menu has the new name",
  );
});

test("with very much of it the list still answers at once", () => {
  const other = createExample({ fullness: "much" });
  for (const query of [
    {},
    { q: "freezer two" },
    { sort: "title", page: 496 },
  ]) {
    const before = performance.now();
    const { data } = other.getNotes({ ...normal, ...query });
    const took = performance.now() - before;
    assert.equal(data.total, 12_400);
    assert.ok(took < 200, `${JSON.stringify(query)} took ${took} ms`);
  }
  assert.equal(other.getPeople().data.length, 240);
  assert.ok(other.getCounts().data.today > 99);
});

test("the page to sign in never looks as if it protected something", () => {
  const draw = (setup) => {
    run(
      `import { renderToString } from "react-dom/server";
       import { SignInPage } from "@/templates/dashboard/install/components/app/sign-in-page";
       globalThis.signInPage = renderToString(<SignInPage sendLink={async () => {}} />);`,
      { "../../lib/setup": `export const setup = ${setup};` },
    );
    return toText(globalThis.signInPage) + globalThis.signInPage;
  };
  const example = draw(`{ data: "example", signIn: "none" }`);
  assert.match(example, /Nobody checks this yet\./);
  assert.match(example, /Open the example/);
  assert.match(example, /Example data\./);
  for (const signIn of ["none", "elsewhere"]) {
    const own = draw(`{ data: "own", signIn: "${signIn}" }`);
    assert.match(own, /Nobody checks this yet\./, signIn);
    assert.doesNotMatch(own, /Open the example/);
  }
  const real = draw(`{ data: "own", signIn: "own" }`);
  assert.doesNotMatch(real, /Nobody checks/);
  for (const html of [example, real]) assert.doesNotMatch(html, /password/i);
});

test("asking for a link never says whether somebody is known", async () => {
  mock.method(console, "error", () => {});
  const ask = async (answer) => {
    globalThis.sendLink = answer;
    run(
      `import { sendLink } from "@/templates/dashboard/install/lib/sign-in";
       globalThis.loaded = sendLink;`,
      {
        "./setup": `export const setup = { data: "own", signIn: "own" };`,
        "./data/own": `export const login = { sendLink: globalThis.sendLink };`,
      },
    );
    return globalThis.loaded("ada@example.com");
  };
  for (const problem of ["not-found", "not-allowed", "invalid", "signed-out"])
    assert.ok((await ask(async () => ({ ok: false, problem }))).ok, problem);
  // Nothing of what the login service says about it comes along.
  const fields = { row: { email: "ada@example.com" } };
  for (const answer of [
    { ok: false, problem: "failed", fields, error: "ada@example.com" },
    { ok: false, problem: "no such user" },
    undefined,
  ])
    assert.deepEqual(await ask(async () => answer), {
      ok: false,
      problem: "failed",
    });
});

test("without a login service nobody is sent a link or signed out", async () => {
  mock.method(console, "error", () => {});
  const load = (setup) => {
    run(
      `import * as signIn from "@/templates/dashboard/install/lib/sign-in";
       globalThis.signIn = { ...signIn };`,
      {
        "./setup": `export const setup = ${setup};`,
        "./data/own": `const told = (what) => async (given) => {
            (globalThis.told ??= []).push([what, given]);
            if (what === "sendLink" && given === "x@y.zz") throw new Error(given);
            return { ok: true };
          };
          export const login = { sendLink: told("sendLink"), signOut: told("signOut") };`,
      },
    );
    return globalThis.signIn;
  };
  for (const setup of [
    `{ data: "example", signIn: "none" }`,
    `{ data: "own", signIn: "elsewhere" }`,
  ]) {
    const { sendLink, signOut } = load(setup);
    assert.equal((await sendLink("ada@example.com")).problem, "not-allowed");
    assert.equal((await signOut()).problem, "not-allowed");
  }
  assert.equal(globalThis.told, undefined);
  const { sendLink } = load(`{ data: "own", signIn: "own" }`);
  assert.equal((await sendLink({ a: 1 })).problem, "invalid");
  assert.equal((await sendLink("x@y.zz")).problem, "failed");
  assert.ok((await sendLink(" ada@example.com ")).ok);
  assert.deepEqual(globalThis.told.at(-1), ["sendLink", "ada@example.com"]);
});

test("what somebody searched for stays out of the address where it has to", () => {
  const query = readQuery({ q: "Odile", kind: "broken" });
  assert.match(getNotesPath(query), /q=Odile/);
  assert.equal(readAddress({ q: "Odile" }).q, "Odile");
  mock.property(app, "searchInAddress", false);
  mock.property(drawnApp, "searchInAddress", false);
  assert.equal(getNotesPath(query), "/notes?kind=broken");
  assert.equal(readAddress({ q: "Odile" }).q, undefined);
  assert.equal(readSent(query).q, "Odile", "an action still gets it");
  // The field in the header leads to an address, and without scripts a form
  // with "get" writes one.
  const html = drawPage("NotesPage", answers.NotesPage, me);
  assert.doesNotMatch(html, /method="get"/i);
  assert.match(html, /method="post"/i);
});

test("a search that nobody could have typed gets a list, not an error", async () => {
  const changes = createChanges(toApi(createExample()));
  for (const sent of [undefined, null, 7, "x", [], { q: { a: 1 }, page: -4 }]) {
    const { ok, data } = await changes.findNotes(sent);
    assert.ok(ok, JSON.stringify(sent));
    assert.equal(data.query.page, 1);
  }
});

test("sending the same thing again writes it once", async () => {
  const example = createExample();
  const changes = createChanges(toApi(example));
  const count = () => example.getNotes(normal).data.total;
  const before = count();
  const note = { words: "Oven one is cold.", kind: "broken", urgent: false };
  const first = await changes.addNote({ ...note, key: "abc1" });
  const again = await changes.addNote({ ...note, key: "abc1" });
  assert.ok(first.ok, first.problem);
  assert.deepEqual(again, first);
  assert.equal(count(), before + 1);
  await changes.addNote({ ...note, key: "abc2" });
  assert.equal(count(), before + 2);

  const { length } = example.getNote("n318").data.history;
  await changes.addAnswer("n318", "Seen it.", "def1");
  await changes.addAnswer("n318", "Seen it.", "def1");
  assert.equal(example.getNote("n318").data.history.length, length + 1);
});

test("many notes at once are one question, and nobody slips through", async () => {
  let questions = 0;
  const api = toApi(createExample());
  const count =
    (ask) =>
    (...sent) => {
      questions += 1;
      return ask(...sent);
    };
  const ids = (await api.getNotes(normal)).data.notes.map(({ id }) => id);
  const changes = createChanges({
    ...api,
    getNote: count(api.getNote),
    getWriters: count(api.getWriters),
  });
  assert.ok((await changes.throwAway(ids)).ok);
  assert.equal(questions, 1);
  // An answer that leaves one out isn't a yes.
  const short = createChanges({
    ...api,
    getWriters: async () => ({ ok: true, data: [] }),
  });
  assert.equal((await short.throwAway([ids[0]])).problem, "not-allowed");
});

const readInstall = () => {
  mock.method(process, "cwd", () =>
    fileURLToPath(new URL(install, import.meta.url)),
  );
  return readLines();
};
const sayLeftovers = (setup, options) => {
  const list = getLeftovers(setup, options);
  const say = (hides) =>
    list.flatMap((one) => (one.hides === hides ? one.text : [])).join("\n");
  return { has: say(true), look: say(false) };
};

test("a fresh install lists all that is made up, not built and not protected", () => {
  const files = readInstall();
  const { has, look } = sayLeftovers(
    { data: "example", signIn: "none" },
    { files },
  );
  for (const part of [
    /The data is made up/,
    /Nobody checks who opens it/,
    /getToday/,
    /"Leftnote" is still in lib\/app\.ts:\d+/,
    /"Alder Street" is still in /,
    /ends in \.example: lib\/app\.ts:\d+$/m,
  ])
    assert.match(has, part);
  assert.match(look, /example\.ts is still there/);
  assert.match(look, /bringBack/);
  assert.doesNotMatch(has, /leftovers\.ts|example\.ts:/);
});

test("somebody's finished app has nothing left, and one name brings it back", () => {
  const api = Object.fromEntries(
    Object.keys(own).map((name) => [name, async () => ({ ok: true })]),
  );
  const setup = { data: "own", signIn: "elsewhere" };
  const files = {
    "lib/app.ts:3": 'name: "Frames",',
    // What looks for them stays, and it isn't a trace.
    "lib/leftovers.ts:14": 'const names = ["Leftnote"];',
    "src/lib/find-leftovers.ts:57": "/** Ends in .example. */",
  };
  const done = sayLeftovers(setup, { files, api });
  assert.equal(done.has, "");
  assert.match(done.look, /^Something in front of this app[^\n]*$/);
  const trace = { ...files, "components/app/x.tsx:8": "// Odile's list" };
  assert.match(
    sayLeftovers(setup, { files: trace, api }).has,
    /"Odile" is still in components\/app\/x\.tsx:8/,
  );
  // A login of your own that isn't there yet counts, too.
  assert.match(
    sayLeftovers({ data: "own", signIn: "own" }, { files, api }).has,
    /sendLink, signOut/,
  );
});

/* What somebody else makes of it: other statuses, no kinds, and data that can't
   answer everything. */

const stages = [
  { id: "ordered", label: "Ordered", is: "ordered" },
  { id: "cut", label: "Being cut", is: "being cut", button: "Start cutting" },
  { id: "ready", label: "Ready", is: "ready", button: "It’s ready" },
  {
    id: "collected",
    label: "Collected",
    is: "collected",
    button: "They have it",
    back: "They don’t have it",
    isFinished: true,
  },
];
/** The pages are a bundle with a copy of its own. */
function setApp(lists) {
  for (const [name, list] of Object.entries(lists)) {
    mock.property(app, name, list);
    mock.property(drawnApp, name, list);
  }
}
const drawAll = (example, has) => {
  const id = example.getNotes(normal).data.notes[0].id;
  const me = example.getMe().data;
  const answers = {
    TodayPage: example.getToday(),
    NotesPage: example.getNotes(normal),
    NotePage: example.getNote(id),
    NewNotePage: example.getPeople(),
    PeoplePage: example.getPeople(),
    PersonPage: example.getPerson("p3"),
    WeekPage: example.getWeek(),
    SettingsPage: example.getSettings(),
  };
  return Object.fromEntries(
    Object.entries(answers).map(([page, result]) => [
      page,
      drawPage(page, result, me, has),
    ]),
  );
};

test("another way with four statuses and no kinds is only a change of the lists", async () => {
  setApp({ statuses: stages, kinds: [], who: {} });
  const board = createExample();
  const { data } = board.getNotes(normal);
  assert.deepEqual(Object.keys(data.counts.status), [
    ...stages.map(({ id }) => id),
    "thrown-away",
  ]);
  const { id } = data.notes[0];
  const pages = drawAll(board);
  for (const [page, html] of Object.entries(pages)) {
    assert.doesNotMatch(toText(html), /undefined|\bBroken\b/, page);
    assert.doesNotMatch(html, /name="(kind|by|for)"/, page);
  }
  // One step after the other, and the last one leads back.
  const changes = createChanges(toApi(board));
  const draw = () => toText(drawPage("NotePage", board.getNote(id), me));
  let from = "ordered";
  for (const { id: status, button } of stages.slice(1)) {
    assert.match(draw(), new RegExp(button), from);
    assert.ok(
      (await changes.change(id, { status, from: { status: from } })).ok,
      status,
    );
    from = status;
  }
  assert.match(draw(), /They don’t have it/);
  assert.ok((await changes.addNote({ words: "Oak, 30 by 40." })).ok);
  assert.equal(board.getNotes(normal).data.notes[0].status, "ordered");
});

test("two taps on the same button are one step", async () => {
  setApp({ statuses: stages, kinds: [] });
  const board = createExample();
  const { id } = board.getNotes(normal).data.notes[0];
  const changes = createChanges(toApi(board));
  const step = { status: "cut", from: { status: "ordered" } };
  assert.ok((await changes.change(id, step)).ok);
  assert.ok((await changes.change(id, step)).ok, "it is there already");
  const late = await changes.change(id, {
    status: "ready",
    from: { status: "ordered" },
  });
  assert.equal(late.problem, "moved");
  assert.equal(board.getNote(id).data.note.status, "cut");
});

test("a status that isn't in the list is never shown as another one", async () => {
  mock.method(console, "error", () => {});
  const { data } = createExample().getToday();
  const answer = (status) =>
    createDoor({
      ...own,
      getMe: async () => ({ ok: true, data: me }),
      getToday: async () => ({
        ok: true,
        data: { ...data, notes: [{ ...data.notes[0], status }] },
      }),
    }).api.getToday();
  assert.equal((await answer("done")).data.unshown, undefined);
  const { notes, unshown } = (await answer("sent")).data;
  assert.deepEqual([notes, unshown], [[], 1]);
});

test("the two lists are looked at before anything is built", async () => {
  const { findMistakes } = await import(`${lib}/statuses.ts`);
  assert.deepEqual(findMistakes(app), []);
  const say = (lists) => findMistakes({ ...app, kinds: [], ...lists }).join();
  assert.equal(say({ statuses: stages }), "");
  assert.match(say({ statuses: stages.slice(0, 1) }), /two to eight/);
  assert.match(say({ statuses: stages.slice(0, 3) }), /nothing is ever done/);
  assert.match(say({ statuses: stages.toReversed() }), /finished already/);
  assert.match(say({ statuses: [...stages, stages[1]] }), /same id/);
  assert.match(
    say({ statuses: [{ ...stages[0], id: "a b" }, ...stages] }),
    /an id is letters/,
  );
});

test("what the data can't answer is on no page", () => {
  const board = createExample({ meId: "p1" });
  const real = toData(toApi(board));
  const without = (...names) =>
    getHas({
      ...real,
      ...Object.fromEntries(names.map((name) => [name, leftOut])),
    });
  const all = (has) => Object.values(drawAll(board, has)).join("\n");
  const full = all();
  const gone = {
    markRead: /Not read|Mark as read|Read by|Got it|Read before/,
    addNote: /Leave a note/,
    throwAway: /Throw away|Thrown away/,
    bringBack: /Throw away|Thrown away/,
    invite: /Let somebody in/,
    getWeek: /The week/,
    getSettings: /href="\/settings"/,
    saveSettings: /href="\/settings"/,
    getPerson: /href="\/people\/p\d/,
    addAnswer: /Tell the others/,
    change: /It’s fixed|It’s done/,
  };
  // A page of its own isn't in the app any more, and here it is drawn anyway.
  const pageOf = { getWeek: "WeekPage", getSettings: "SettingsPage" };
  pageOf.getPerson = "PersonPage";
  pageOf.saveSettings = "SettingsPage";
  pageOf.addNote = "NewNotePage";
  for (const [name, words] of Object.entries(gone)) {
    assert.match(full, words, `${name}, with everything`);
    const pages = drawAll(board, without(name));
    if (pageOf[name]) delete pages[pageOf[name]];
    for (const [page, html] of Object.entries(pages))
      assert.doesNotMatch(
        html.replaceAll("<!-- -->", ""),
        words,
        `${name}, ${page}`,
      );
  }
  const has = without("getToday", "getCounts");
  assert.equal(hasPage(has, "/today"), false);
  assert.ok(hasPage(has, "/notes?status=open"));
  assert.doesNotMatch(all(has), /href="\/today"/);
});

test("every sentence is in lib/texts.ts", async () => {
  const { default: ts } = await import("typescript");
  const said = [];
  const names =
    /^(aria-label|title|label|loadingLabel|placeholder|description|detail|hint|emptyText|errorText|header|text|quote)$/;
  const folder = new URL(`${install}/`, import.meta.url);
  for (const file of readdirSync(folder, { recursive: true })) {
    const path = file.replaceAll("\\", "/");
    // What a row shows has the names of its fields there.
    if (!/^(app|components)\/.*\.tsx$/.test(path) || /note-row/.test(path))
      continue;
    const code = readFileSync(new URL(path, folder), "utf8");
    const source = ts.createSourceFile(path, code, 99, true, ts.ScriptKind.TSX);
    const isWords = (node) =>
      node && ts.isStringLiteralLike(node) && /[a-z]{2}/i.test(node.text);
    const visit = (node) => {
      if (ts.isJsxText(node) && /[a-z]{2}/i.test(node.text)) said.push(node);
      if (
        (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) &&
        names.test(node.name.getText()) &&
        isWords(node.initializer)
      )
        said.push(node);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.deepEqual(
    said.map((node) => `${node.getSourceFile().fileName}: ${node.getText()}`),
    [],
  );
});

test("an API is asked with a time limit, a token, and up to the last page", async () => {
  const { askAll, createAsk } = await import(`${lib}/data/http.ts`);
  const asked = [];
  const server = createServer((request, answer) => {
    asked.push(request.headers.authorization);
    const url = new URL(request.url, "http://here");
    if (url.pathname === "/slow") return;
    if (url.pathname === "/none") return answer.writeHead(404).end("{}");
    if (url.pathname === "/breaks")
      return answer.writeHead(500).end("row of ada@example.com");
    // Fifty at the most, whatever is asked for, as the real ones do.
    const page = Number(url.searchParams.get("page") ?? 1);
    const rows = Array.from({ length: 56 }, (_, index) => ({ id: index + 1 }));
    answer.setHeader("content-type", "application/json");
    const items = rows.slice((page - 1) * 50, page * 50);
    answer.end(JSON.stringify({ items, total: rows.length }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    const ask = createAsk({ url, token: "made-up", patience: 200 });
    const rows = await askAll((page) => ask(`/rows?page=${page}`));
    assert.equal(rows.length, 56);
    assert.equal(new Set(rows.map(({ id }) => id)).size, 56);
    assert.ok(asked.every((token) => token === "Bearer made-up"));
    const fails = async (work, problem) => {
      const error = await work.catch((error) => error);
      assert.equal(error.problem, problem);
      assert.doesNotMatch(String(error), /ada@/);
    };
    await fails(ask("/none"), "not-found");
    await fails(ask("/breaks"), "failed");
    // A question that takes too long failed. A change may have arrived.
    await fails(ask("/slow"), "failed");
    await fails(ask("/slow", { method: "PATCH", body: {} }), "unsure");
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test("a stand-in and another day only work while developing", async () => {
  const { getNow, tryAs } = await import(`${lib}/data/try-out.ts`);
  process.env.TRY_AS = "11";
  process.env.TRY_NOW = "2027-03-10T15:00:00Z";
  process.env.NODE_ENV = "development";
  assert.equal(tryAs(), "11");
  assert.equal(getNow(), "2027-03-10T15:00:00.000Z");
  process.env.NODE_ENV = "production";
  assert.equal(tryAs(), undefined);
  assert.ok(Math.abs(Date.parse(getNow()) - Date.now()) < 5000);
  delete process.env.TRY_AS;
  delete process.env.TRY_NOW;
});

test("the build finds the example's words, a stand-in and what nothing uses", async () => {
  const { findUnused } = await import(`${lib}/read-lines.ts`);
  const built = async () => ({ ok: true });
  const api = Object.fromEntries(Object.keys(own).map((name) => [name, built]));
  const say = (files, more) =>
    sayLeftovers(
      { data: "own", signIn: "elsewhere" },
      { files, api: { ...api, ...more } },
    );
  assert.match(
    say({ "lib/texts.ts:4": '  today: "Last night",' }).look,
    /"night" is still in lib\/texts\.ts:4/,
  );
  // The name of a value isn't a word that somebody reads.
  assert.doesNotMatch(
    say({ "lib/texts.ts:4": "  `Written ${getDay(note)}`," }).look,
    /still in/,
  );
  assert.doesNotMatch(
    say({ "lib/texts.ts:4": "  night: getNight(note)," }).look,
    /still in/,
  );
  assert.match(
    say({ "lib/data/own.ts:9": "  const id = tryAs();" }).has,
    /No login yet/,
  );
  const { has, look } = say({}, { markRead: leftOut, getWeek: leftOut });
  assert.equal(has, "");
  assert.doesNotMatch(look, /markRead|getWeek/);
  assert.match(
    say({}, { getNotes: leftOut }).has,
    /Can't be left out.*getNotes/,
  );

  const files = {
    "app/page.tsx:1": 'import { List } from "../components/app/list";',
    "components/app/list.tsx:1": 'import { Row } from "@/components/ui/row";',
    "components/ui/row.tsx:1": "",
    "components/app/week.tsx:1": 'import { Bars } from "../ui/bars";',
    "components/ui/bars.tsx:1": "",
  };
  assert.deepEqual(findUnused(files), [
    "components/app/week.tsx",
    "components/ui/bars.tsx",
  ]);
});

/* What a review of 2.0.0 found. */

/** Somebody's own data that answers these, for an owner. */
const openDoor = (data, who = { ...me, role: "owner" }) =>
  createDoor({
    ...own,
    getMe: async () => ({ ok: true, data: who }),
    ...data,
  });

test("null from a database is the same as nothing there", async () => {
  // A row of SELECT has every column, and an empty one is null.
  const empty = {
    urgent: null,
    thing: null,
    next: null,
    cause: null,
    due: null,
    by: null,
    for: null,
    readAt: null,
    answers: null,
    lastAnswer: null,
    thrownAwayAt: null,
  };
  const row = {
    ...empty,
    id: "n1",
    title: "The scale is off.",
    text: "",
    kind: "broken",
    status: "open",
    writtenAt: "2027-06-13T23:40-07:00",
  };
  const answer = async (data) => ({ ok: true, data });
  const { api } = openDoor(
    {
      getNote: () =>
        answer({
          note: { ...row, readBy: null },
          history: [
            { id: "a", at: row.writtenAt, by: null, text: "x", isSystem: null },
          ],
          before: null,
          people: [{ id: "p1", name: "Ada", phone: null }],
          now: row.writtenAt,
        }),
      getToday: () =>
        answer({
          day: "2027-06-13",
          notes: [row],
          still: [],
          yours: null,
          on: null,
          nightPerson: null,
          start: null,
        }),
      getPeople: () =>
        answer([{ ...me, phone: null, today: null, place: undefined }]),
    },
    { ...me, place: { ...me.place, nightEndsAt: null, owner: null } },
  );
  for (const name of ["getMe", "getNote", "getToday", "getPeople"]) {
    const said = await api[name]("n1");
    assert.ok(said.ok, name);
    assert.doesNotMatch(JSON.stringify(said), /null/, name);
  }
  const page = toText(drawPage("NotePage", await api.getNote("n1"), me));
  assert.doesNotMatch(page, /Thrown away|Bring it back/);
  assert.match(page, /It’s fixed/);
  const today = toText(drawPage("TodayPage", await api.getToday(), me));
  assert.match(today, /One you haven’t read/);
  // A figure that couldn't be had is null on purpose, and stays it.
  const week = createExample().getWeek("2026-10-05");
  const { data } = await openDoor({ getWeek: async () => week }).api.getWeek();
  assert.equal(data.left, null);
});

/** An API that answers each address with what the test says. */
async function withServer(answers, work) {
  const asked = [];
  const server = createServer((request, answer) => {
    asked.push(`${request.method} ${request.url}`);
    const [status = 404, body = ""] =
      answers[new URL(request.url, "http://here").pathname] ?? [];
    answer.writeHead(status).end(body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await work(`http://127.0.0.1:${server.address().port}`, asked);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test("a change that was answered with yes is saved, whatever the answer holds", async () => {
  const { createAsk } = await import(`${lib}/data/http.ts`);
  const answers = {
    "/empty": [200],
    "/words": [201, "Created"],
    "/none": [204],
    "/row": [200, `{"id":7}`],
    "/wrong": [422, "{}"],
    "/busy": [503],
    "/gateway": [504],
    "/slow": [408],
  };
  await withServer(answers, async (url) => {
    const ask = createAsk({ url, token: "made-up" });
    const change = { method: "PATCH", body: {} };
    for (const path of ["/empty", "/words", "/none"])
      assert.equal(await ask(path, change), undefined, path);
    assert.deepEqual(await ask("/row", change), { id: 7 });
    const say = (path, sent) =>
      ask(path, sent).then(
        () => "ok",
        ({ problem }) => problem,
      );
    // Whoever stood in between gave up, and the change may have got through.
    for (const path of ["/busy", "/gateway", "/slow"]) {
      assert.equal(await say(path, change), "unsure", path);
      assert.equal(await say(path), "failed", `${path}, a question`);
    }
    assert.equal(await say("/wrong", change), "failed");
    // A question needs what it asked for.
    assert.equal(await say("/words"), "failed");
  });
});

test("the token never goes anywhere but under the address of the API", async () => {
  const { createAsk } = await import(`${lib}/data/http.ts`);
  await withServer({ "/api/v1/orders": [200, "{}"] }, async (url, asked) => {
    for (const base of [`${url}/api/v1`, `${url}/api/v1/`])
      for (const path of ["/orders", "orders"])
        await createAsk({ url: base, token: "made-up" })(path);
    assert.deepEqual(asked, Array(4).fill("GET /api/v1/orders"));
    const ask = createAsk({ url: `${url}/api/v1`, token: "made-up" });
    for (const path of [`${url}/other`, "../../admin", "/../v2/orders"])
      await assert.rejects(ask(path), { problem: "failed" }, path);
    assert.equal(asked.length, 4);
  });
});

test("a list that changes while it is read has each row once and none missing", async () => {
  const { askAll } = await import(`${lib}/data/http.ts`);
  const read = async (additions, getId) => {
    let rows = ["e", "d", "c", "b", "a"].map((id) => ({ id }));
    let left = additions;
    const all = await askAll(async (page) => {
      const items = rows.slice((page - 1) * 2, page * 2);
      const answer = { items, total: rows.length };
      if (page === 1 && left-- > 0) rows = [{ id: `new${left}` }, ...rows];
      return answer;
    }, getId);
    return all.map(({ id }) => id);
  };
  assert.deepEqual(await read(0), ["e", "d", "c", "b", "a"]);
  assert.deepEqual(await read(1), ["new0", "e", "d", "c", "b", "a"]);
  // Again and again, it says that it can't, and never leaves one out.
  await assert.rejects(read(9), { problem: "failed" });
  await assert.rejects(read(0, { getId: () => undefined }), {
    problem: "failed",
  });
});

test("without getWriters a row that isn't there is still refused", async () => {
  const hit = [];
  const note = createExample().getNote("n318").data;
  const { api, as } = openDoor({
    getWriters: leftOut,
    getNote: async (_, id) =>
      id === "n318"
        ? { ok: true, data: note }
        : { ok: false, problem: "not-found" },
    throwAway: async (_, ids) => (hit.push(ids), { ok: true }),
    bringBack: async (_, ids) => (hit.push(ids), { ok: true }),
    change: async (_, id) => (hit.push(id), { ok: true }),
  });
  const changes = createChanges(api, { as, knowsWriters: false });
  for (const ids of [["foreign"], ["n318", "foreign"]])
    for (const name of ["throwAway", "bringBack"])
      assert.equal((await changes[name](ids)).problem, "not-found", name);
  const words = { words: "Taken over.", from: { words: "Before." } };
  assert.equal((await changes.change("foreign", words)).problem, "not-found");
  assert.deepEqual(hit, []);
  assert.ok((await changes.throwAway(["n318"])).ok);
  assert.deepEqual(hit, [["n318"]]);
});

test("words, a kind and a person are only changed from what the page showed", async () => {
  const board = createExample();
  const changes = createChanges(toApi(board));
  const get = () => board.getNote("n318").data.note;
  const before = joinWords(get());
  const first = { words: "It’s off now.", from: { words: before } };
  assert.ok((await changes.change("n318", first)).ok);
  // It arrived before, so sending it again is no problem.
  assert.ok((await changes.change("n318", first)).ok);
  const late = { words: "My half of it.", from: { words: before } };
  assert.equal((await changes.change("n318", late)).problem, "moved");
  assert.equal(get().title, "It’s off now.");

  assert.ok(
    (await changes.change("n318", { for: "p4", from: { for: "p3" } })).ok,
  );
  const other = { for: null, from: { for: "p3" } };
  assert.equal((await changes.change("n318", other)).problem, "moved");
  assert.equal(get().for.id, "p4");
  assert.ok(
    (await changes.change("n318", { for: null, from: { for: "p4" } })).ok,
  );
  assert.ok(
    (await changes.change("n318", { for: "p3", from: { for: null } })).ok,
  );

  assert.ok(
    (await changes.change("n318", { kind: "to-do", from: { kind: "broken" } }))
      .ok,
  );
  const kind = { kind: "to-know", from: { kind: "broken" } };
  assert.equal((await changes.change("n318", kind)).problem, "moved");
  // Without what the page showed, nobody could tell.
  for (const change of [{ words: "Hello." }, { kind: "to-do" }, { for: null }])
    assert.equal((await changes.change("n318", change)).problem, "invalid");
});

test("one row in a state that nobody knows doesn't take the others with it", async () => {
  const said = [];
  mock.method(console, "error", (...words) => said.push(words.join(" ")));
  const { data: today } = createExample().getToday();
  const { data: list } = createExample().getNotes(normal);
  const { data: person } = createExample().getPerson("p3");
  const spoil = (rows) =>
    rows.map((row, index) => (index === 0 ? { ...row, status: "sent" } : row));
  const { api } = openDoor({
    getToday: async () => ({
      ok: true,
      data: { ...today, notes: spoil(today.notes) },
    }),
    getNotes: async () => ({
      ok: true,
      data: { ...list, notes: spoil(list.notes) },
    }),
    getPerson: async () => ({
      ok: true,
      data: { ...person, open: spoil(person.open) },
    }),
  });
  for (const [name, page, rows] of [
    ["getToday", "TodayPage", "notes"],
    ["getNotes", "NotesPage", "notes"],
    ["getPerson", "PersonPage", "open"],
  ]) {
    said.length = 0;
    const answer = await api[name](name === "getNotes" ? normal : "p3");
    assert.ok(answer.ok, name);
    assert.equal(answer.data.unshown, 1, name);
    assert.ok(answer.data[rows].length > 0, name);
    const html = toText(drawPage(page, answer, me));
    assert.match(html, /One couldn’t be shown\./, name);
    if (name === "getNotes") assert.match(html, /1 to 25 of 72/);
    const logged = said.map((line) => JSON.parse(line));
    assert.equal(logged.length, 1, name);
    assert.match(logged[0].row, /^n\d+$/);
  }
  // On its own page there is nothing else to show.
  const one = createExample().getNote("n318").data;
  const { api: alone } = openDoor({
    getNote: async () => ({
      ok: true,
      data: { ...one, note: { ...one.note, status: "sent" } },
    }),
  });
  assert.equal((await alone.getNote("n318")).problem, "failed");
});
