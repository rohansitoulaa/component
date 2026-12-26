import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

/* What must never happen in the dashboard, and that its figures are counted. */

const install = "../templates/dashboard/install";
const lib = `${install}/lib`;
const { createExample, toApi } = await import(`${lib}/data/example.ts`);
const { chooseApi } = await import(`${lib}/data/door.ts`);
const { notBuilt, own } = await import(`${lib}/data/own.ts`);
const { createChanges, readNoteForm } = await import(`${lib}/changes.ts`);
const { getNotesPath, readQuery, readWeek } = await import(`${lib}/query.ts`);
const { joinWords, splitWords } = await import(`${lib}/words.ts`);
const { getNight } = await import(`${lib}/dates.ts`);
const { may } = await import(`${lib}/may.ts`);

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
  const pages = { TodayPage, NotesPage, NotePage, NewNotePage, PeoplePage,
    PersonPage, WeekPage, SettingsPage };
  const nothing = async () => ({ ok: true });
  const actions = { markRead: nothing, addAnswer: nothing, change: nothing,
    throwAway: nothing, bringBack: nothing, deleteThrownAway: nothing,
    saveSettings: nothing, invite: nothing, sendNote: async () => ({}) };
  globalThis.drawPage = (name, result, me) => {
    const Page = pages[name];
    return renderToString(
      <AppFrame me={me} actions={actions} canThrowAway><Page result={result} /></AppFrame>
    );
  };
  globalThis.drawFrame = () => renderToString(<AppFrame />);
`);
const { drawPage, drawFrame } = globalThis;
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
  run(
    `import * as actions from "@/templates/dashboard/install/lib/actions";
     import { api } from "@/templates/dashboard/install/lib/data/index";
     globalThis.loaded = { ...actions };
     globalThis.door = api;`,
    {
      "../setup": `export const setup = ${setup};`,
      "./own": `export const own = globalThis.testApi;
        export const notBuilt = () => {};`,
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
  markRead: [["n318"]],
  addAnswer: ["n318", "Seen it."],
  change: ["n318", { words: "Freezer two is fine." }],
  throwAway: [["n318"]],
  bringBack: [["n318"]],
  sendNote: [{}, text("Hello.")],
  deleteThrownAway: [1],
  saveSettings: ["place", { name: "Pier Nine", nightEndsAt: "05:00" }],
  invite: ["ada@example.com", "member"],
};

test("own data without a login answers nothing on a live address", async () => {
  mock.method(console, "warn", () => {});
  process.env.NODE_ENV = "production";
  globalThis.testApi = toApi(createExample());
  const setup = `{ data: "own", signIn: "none" }`;
  const actions = loadActions(setup);
  const questions = {
    getNotes: [normal],
    getNote: ["n318"],
    getPerson: ["p3"],
  };
  for (const [name, ask] of Object.entries(globalThis.door)) {
    const answer = await ask(...(questions[name] ?? calls[name] ?? []));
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

test("own data never falls back to the example", async () => {
  const made = () => assert.fail("the example was asked");
  for (const signIn of ["none", "own", "elsewhere"]) {
    for (const isLive of [true, false]) {
      const api = chooseApi({ data: "own", signIn }, isLive, {
        example: made,
        own,
      });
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
    { kind: "to-do" },
    { for: null },
    { status: "done", for: "p5" },
  ]) {
    const answer = await actions.change("n318", change);
    assert.equal(answer.problem, "not-allowed", JSON.stringify(change));
  }
  assert.equal(JSON.stringify(his.getNote("n318").data.note), before);
  assert.ok((await actions.throwAway(["n314"])).ok, "his own");
  assert.ok((await actions.change("n318", { status: "done" })).ok);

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
    changes.change("n318", { status: "thrown-away" }),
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
  const changes = createChanges({
    ...toApi(createExample()),
    addAnswer: async (_, words) => {
      throw new Error(words);
    },
  });
  await changes.addAnswer("n318", "Odile's number is new.");
  assert.deepEqual(said, ["addAnswer: failed"]);
});

test("on a live address the example can only be read", async () => {
  process.env.NODE_ENV = "production";
  const actions = loadActions(`{ data: "example", signIn: "none" }`);
  const before = JSON.stringify(await globalThis.door.getToday());
  for (const [name, act] of Object.entries(actions)) {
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
  assert.equal(all.getCounts().data.broken, 2);
  assert.equal(all.getToday().data.broken.length, 2);
  const week = all.getWeek().data;
  assert.equal(week.stillBroken, 2);
  const shown = toText(drawPage("WeekPage", all.getWeek(), me));
  assert.match(shown, /Still broken\s+2\s/);
  assert.equal(week.left, 38);
  assert.equal(week.leftBefore, 32);
  assert.deepEqual(
    week.nights.map(({ night, count }) => [night, count]),
    Object.entries(nights).sort().slice(2),
  );
  // One is fixed, and every place says so.
  all.change("n318", { status: "done" });
  assert.equal(all.getCounts().data.broken, 1);
  assert.equal(all.getToday().data.broken.length, 1);
  assert.equal(all.getWeek().data.stillBroken, 1);
  all.change("n318", { status: "open" });
  const unread = all.getToday().data.notes.filter(({ readAt }) => !readAt);
  assert.equal(all.getCounts().data.unread, unread.length);
  // Every count beside a choice is what the choice shows.
  for (const kind of ["broken", "to-do", "to-know"]) {
    const { found, counts } = all.getNotes({ ...normal, kind, by: "p1" }).data;
    assert.equal(counts.kind[kind], found);
    assert.equal(counts.by.p1, found);
  }
});

test("the address of a list says all of it, and nothing it doesn't know", () => {
  const path =
    "/notes?q=freezer&kind=broken&status=open&by=p1&sort=title&page=2";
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
  board.change(id, { status: "done" });
  board.change(id, { status: "open" });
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
    if (!/\.tsx?$/.test(file) || /example\.ts$/.test(file)) continue;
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
    [early.left, early.readInTime, early.stillBroken],
    [null, null, null],
  );
  const shown = toText(drawPage("WeekPage", { ok: true, data: early }, me));
  assert.match(shown, /No figure/);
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
    chooseApi({ data: "own", signIn: "own" }, true, {
      own: {
        ...toApi(createExample({ meId: "p1" })),
        getMe: async () => ({ ok: true, data: { ...me, role } }),
      },
    });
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
  assert.ok(other.getCounts().data.unread > 99);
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
