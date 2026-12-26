/* The dashboard as somebody gets it: installed into an empty project, built and
   opened. It takes some minutes and needs the gallery on port 3100, so it isn't
   part of `npm test`:

     node --test src/registry/installed/dashboard.test.mjs

   `INSTALL=<folder>` takes an install that is there already and puts the files
   of today into it. */
import assert from "node:assert/strict";
import { execFileSync, execSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after, afterEach } from "node:test";
import "../library.mjs";

const gallery = "http://localhost:3100";
const template = "../../templates/dashboard";
const { createExample } = await import(
  `${template}/install/lib/data/example.ts`
);
const { default: meta } = await import(`${template}/meta.ts`);

const files = new Map();
/** The template, and every part it is made of. */
async function getFiles(address) {
  const item = await (await fetch(address)).json();
  for (const { target, content } of item.files) {
    const place = target
      .replace(/^~\//, "")
      .replace(/^@ui\//, "components/ui/")
      .replace(/^@/, "");
    if (files.has(place)) return;
    files.set(place, content);
  }
  for (const part of item.registryDependencies ?? [])
    if (part.startsWith(gallery)) await getFiles(part);
}
await getFiles(`${gallery}/r/dashboard.json`);

const { INSTALL } = process.env;
const temporary = INSTALL
  ? undefined
  : mkdtempSync(path.join(tmpdir(), "dashboard-"));
const root = INSTALL ?? path.join(temporary, "app");
if (temporary) {
  execSync(
    `npx --yes shadcn@latest init ${gallery}/r/dashboard.json -t next -n app -d`,
    { cwd: temporary, stdio: "pipe" },
  );
}

const write = (file, text) => {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
};
const putBack = () => {
  for (const [place, content] of files) write(place, content);
};
if (INSTALL) putBack();

const next = path.join(root, "node_modules/next/dist/bin/next");
const build = () =>
  execFileSync(process.execPath, [next, "build"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NODE_ENV: "production" },
  });

const getFreePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

let server;
async function start(env = {}) {
  const port = await getFreePort();
  let log = "";
  server = spawn(process.execPath, [next, "start", "-p", String(port)], {
    cwd: root,
    env: { ...process.env, NODE_ENV: "production", ...env },
  });
  for (const from of [server.stdout, server.stderr])
    from.on("data", (text) => (log += text));
  const address = `http://127.0.0.1:${port}`;
  for (let turn = 0; ; turn++) {
    try {
      await fetch(`${address}/robots.txt`);
      break;
    } catch (error) {
      if (turn > 60) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  return { address, getLog: () => log };
}
async function stop() {
  if (!server) return;
  const gone = new Promise((resolve) => server.once("exit", resolve));
  server.kill();
  await gone;
  server = undefined;
}
afterEach(stop);
after(() => {
  if (temporary) rmSync(temporary, { recursive: true, force: true });
  else putBack();
});

const paths = [
  ...meta.demos[0].pages.map((page) => page.path),
  "/notes?q=freezer",
  "/notes?kind=broken&page=2",
  "/week?week=2027-06-07",
];

/** Every page and route that is really in the folder, also one that isn't in the
    list of the demo. The part in brackets gets an id that is there. */
const getRoutes = () =>
  readdirSync(path.join(root, "app"), { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /(^|\/)(page|route)\.tsx?$/.test(file))
    .map((file) => {
      const parts = file.split("/").slice(0, -1);
      const parent = parts.at(-2);
      return `/${parts
        .filter((part) => !/^\(.*\)$/.test(part))
        .map((part) =>
          part.startsWith("[") ? (parent === "people" ? "p3" : "n318") : part,
        )
        .join("/")}`;
    });

/** Every name, phone and piece of a note, as it would stand in any answer. */
const example = createExample({ meId: "p1" });
const secrets = (() => {
  const people = example.getPeople().data;
  const notes = [1, 2, 3].flatMap(
    (page) => example.getNotes({ sort: "-written", page }).data.notes,
  );
  const { history } = example.getNote("n318").data;
  const texts = [
    ...notes.flatMap(({ title, text }) => [title, text]),
    ...history.map(({ text }) => text),
  ];
  return [
    ...new Set([
      ...people.flatMap(({ name, phone }) => [...name.split(" "), phone]),
      // Quotes are written in more than one way, so only what is between them.
      ...texts
        .flatMap((text) => text.split(/[^\p{L}\d ,.]+/u))
        .filter((text) => text.length > 14),
    ]),
  ];
})();
const findSecrets = (text) => secrets.filter((secret) => text.includes(secret));

/** All of it: the page, and what the browser gets when somebody goes on to it. */
async function read(address, page) {
  const answers = [];
  const rsc = { RSC: "1" };
  const prefetch = { ...rsc, "Next-Router-Prefetch": "1" };
  const segment = "Next-Router-Segment-Prefetch";
  for (const headers of [
    {},
    rsc,
    prefetch,
    { ...prefetch, [segment]: "/_tree" },
    { ...prefetch, [segment]: "/_index" },
  ]) {
    const answer = await fetch(address + page, { headers });
    const head = [...answer.headers].flat().join(" ");
    answers.push(head + (await answer.text()));
  }
  return answers.join("\n");
}

/** Something that each action could take. One that isn't here gets all of them. */
const bodies = [
  [["n318"]],
  ["n318", "Seen it."],
  ["n318", { words: "Taken over." }],
  [{ sort: "-written", page: 1 }],
  [1],
  ["place", { name: "Taken over", nightEndsAt: "05:00" }],
  ["ada@example.com", "member"],
  ["ada@example.com"],
  [],
].map((body) => JSON.stringify(body));

/** Every action in the build, as anybody on the internet can call it. */
async function callActions(address) {
  const manifest = JSON.parse(
    readFileSync(
      path.join(root, ".next/server/server-reference-manifest.json"),
      "utf8",
    ),
  );
  const said = [];
  for (const [id, { exportedName }] of Object.entries(manifest.node))
    for (const page of ["/today", "/sign-in"])
      for (const body of bodies) {
        const answer = await fetch(address + page, {
          method: "POST",
          redirect: "manual",
          headers: {
            "Next-Action": id,
            Origin: address,
            "Content-Type": "text/plain;charset=UTF-8",
          },
          body,
        });
        said.push({ name: exportedName, text: await answer.text() });
      }
  assert.ok(new Set(said.map(({ name }) => name)).size >= 12, "all of them");
  return said;
}

const hash = "notforthebrowser";
/** Somebody's own.ts in which no function looks at who is asking, and every row
    has all its columns. `WHO` is what the login service would say. */
const forgetful = `import type { Data } from "./api";
import { createExample, toApi, toData } from "./example";
import type { Result } from "./types";

export async function notBuilt() {
  return { ok: false, problem: "failed" } as const;
}
const data = toData(toApi(createExample({ meId: "p1" })));
function spoil(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(spoil);
  if (typeof value !== "object" || value === null) return value;
  const inside = Object.entries(value).map(([key, one]) => [key, spoil(one)]);
  return { ...Object.fromEntries(inside), passwordHash: "${hash}" };
}
const spied = Object.entries(data).map(([name, ask]) => [
  name,
  async (...given: unknown[]) => {
    console.info("ASKED", name, JSON.stringify(given.slice(1)));
    if (process.env.BREAKS === "throws")
      throw Object.assign(new Error("${hash}"), { detail: "${hash}", parameters: ["${hash}"] });
    if (process.env.BREAKS === "fields")
      return { ok: false, problem: "failed", fields: { row: { passwordHash: "${hash}" }, words: "${hash}" } };
    const answer = await (
      ask as (...given: unknown[]) => Promise<Result<unknown>>
    )(...given);
    return answer.ok ? { ...answer, data: spoil(answer.data) } : answer;
  },
]);
export const own = {
  ...Object.fromEntries(spied),
  getMe: async () => {
    if (process.env.WHO === "odile") return data.getMe();
    if (process.env.WHO === "throws")
      throw Object.assign(new Error("${hash}"), { detail: "${hash}" });
    if (process.env.WHO === "not-built") return notBuilt();
    return { ok: false, problem: "signed-out" };
  },
} as Data;
export const login: {
  sendLink(email: string): Promise<Result<void>>;
  signOut(): Promise<Result<void>>;
} = {
  sendLink: async (email) => {
    console.info("LOGIN sendLink");
    if (process.env.BREAKS === "throws") throw new Error("${hash} " + email);
    return { ok: false, problem: "failed", fields: { row: "${hash}" } };
  },
  signOut: async () => {
    console.info("LOGIN signOut");
    if (process.env.BREAKS === "throws") throw new Error("${hash}");
    return { ok: false, problem: "failed", fields: { row: "${hash}" } };
  },
};
`;

test("a fresh install says what is made up, on every page and in the build", async () => {
  const said = build();
  assert.match(said, /Don't put real people into this until all of it is gone/);
  assert.match(said, /"Leftnote" is still in [^\n]*app\.ts:\d+/);
  assert.match(said, /Not built yet in lib\/data\/own\.ts: getMe/);

  const { address } = await start();
  for (const page of paths) {
    const answer = await fetch(address + page);
    assert.match(await answer.text(), /Example data\. The people/, page);
    const { headers } = answer;
    assert.equal(headers.get("referrer-policy"), "same-origin", page);
    assert.equal(headers.get("x-content-type-options"), "nosniff", page);
    assert.match(headers.get("content-security-policy"), /frame-ancestors/);
    // Nothing between the server and the browser may keep somebody's page.
    if (page !== "/sign-in")
      assert.match(headers.get("cache-control"), /no-store/, page);
  }
  // Or the tests below would look for nothing.
  assert.ok(findSecrets(await read(address, "/today")).length > 10);
});

for (const signIn of ["none", "own", "elsewhere"]) {
  test(`signIn "${signIn}": a stranger gets no word, whatever own.ts forgets`, async () => {
    write("lib/data/own.ts", forgetful);
    const setup = files.get("lib/setup.ts");
    const changed = setup.replace(
      'data: "example", signIn: "none"',
      `data: "own", signIn: "${signIn}"`,
    );
    assert.notEqual(changed, setup);
    write("lib/setup.ts", changed);
    build();

    // With "none" even somebody whom own.ts knows is nobody.
    const strangers =
      signIn === "none"
        ? ["nobody", "odile"]
        : ["nobody", "not-built", "throws"];
    for (const WHO of strangers) {
      const { address, getLog } = await start({ WHO });
      const others = [...getRoutes(), "/notes/n1", "/people/p1", "/nothing"];
      for (const page of new Set([...paths, ...others])) {
        const said = await read(address, page);
        assert.deepEqual(findSecrets(said), [], `${page}, ${WHO}`);
        assert.ok(!said.includes(hash), `${page}, ${WHO}`);
      }
      for (const { name, text } of await callActions(address)) {
        assert.deepEqual(findSecrets(text), [], `${name}, ${WHO}`);
        assert.ok(!text.includes(hash), `${name}, ${WHO}`);
        assert.doesNotMatch(text, /"ok":true/, `${name}, ${WHO}`);
      }
      const log = getLog();
      assert.doesNotMatch(log, /ASKED/, WHO);
      assert.ok(!log.includes(hash), `the log, ${WHO}`);
      // Those two are for somebody who isn't signed in.
      assert.equal(/LOGIN/.test(log), signIn === "own", WHO);
      await stop();
    }
    if (signIn === "none") return;

    const { address, getLog } = await start({ WHO: "odile" });
    for (const page of paths) {
      const all = await read(address, page);
      if (page === "/today") assert.ok(findSecrets(all).length > 10);
      assert.ok(!all.includes(hash), `${page} holds a column of its own`);
    }
    const before = getLog().length;
    const steering = encodeURIComponent("a/../../admin?x=1");
    for (const page of [`/notes/${steering}`, `/people/${steering}`])
      await read(address, page);
    assert.doesNotMatch(getLog().slice(before), /ASKED (getNote|getPerson) /);
    await stop();

    // A database that breaks says nothing about the row, there or in the log.
    for (const BREAKS of ["throws", "fields"]) {
      const { address, getLog } = await start({ WHO: "odile", BREAKS });
      for (const page of new Set([...paths, ...getRoutes()]))
        assert.ok(
          !(await read(address, page)).includes(hash),
          `${page} ${BREAKS}`,
        );
      for (const { name, text } of await callActions(address))
        assert.ok(!text.includes(hash), `${name} ${BREAKS}`);
      assert.match(getLog(), /"level":"error","event":"getToday"/);
      assert.ok(!getLog().includes(hash), `the log ${BREAKS}`);
      await stop();
    }
  });
}

test("the test for two places runs in a fresh install", () => {
  putBack();
  // With it Node leaves out a test that is started by a test.
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  assert.ok(NODE_TEST_CONTEXT);
  const run = () =>
    execSync("npx --yes tsx --test lib/data/two-places.test.ts", {
      cwd: root,
      encoding: "utf8",
      stdio: "pipe",
      env,
    });
  assert.match(run(), /pass 1/);
  // With own data and nothing filled in, it doesn't pass by doing nothing.
  write(
    "lib/setup.ts",
    files
      .get("lib/setup.ts")
      .replace('data: "example", signIn', 'data: "own", signIn'),
  );
  assert.throws(run, (error) => /This test writes/.test(error.stdout));
});
