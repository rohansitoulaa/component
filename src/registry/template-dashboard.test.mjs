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
const { getNotesPath, readQuery } = await import(`${lib}/query.ts`);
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
  const pages = { TodayPage, NotesPage, NotePage, NewNotePage };
  const nothing = async () => ({ ok: true });
  const actions = { markRead: nothing, addAnswer: nothing, change: nothing,
    throwAway: nothing, bringBack: nothing, sendNote: async () => ({}) };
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
};
const problems = [
  "not-found",
  "not-allowed",
  "signed-out",
  "read-only",
  "invalid",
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
  for (const name of ["change", "throwAway", "bringBack"]) {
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
    assert.equal((await act(...calls[name])).problem, "read-only", name);
  }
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
