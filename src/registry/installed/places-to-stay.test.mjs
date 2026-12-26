/* The houses to stay in as somebody gets them: installed into an empty project,
   built and opened, also with an address that nobody should have. The preview
   runs in the browser, so a page that only breaks on the server looks fine
   there. It takes some minutes and needs the gallery on port 3100, so it isn't
   part of `npm test`:

     node --test src/registry/installed/places-to-stay.test.mjs

   `INSTALL=<folder>` takes an install that is there already and puts the files
   of today into it. */
import assert from "node:assert/strict";
import { execFileSync, execSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after, afterEach } from "node:test";
import { openChrome } from "../../../scripts/chrome.mjs";
import "../library.mjs";

const gallery = "http://localhost:3100";
const template = "../../templates/places-to-stay";
const { default: meta } = await import(`${template}/meta.ts`);
const { gone, places } = await import(`${template}/install/lib/places.ts`);
const { owners } = await import(`${template}/install/lib/owners.ts`);
/** An owner with one house has no page of their own. */
const withPage = owners.filter(
  ({ slug }) => places.filter(({ owner }) => owner === slug).length > 1,
);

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
await getFiles(`${gallery}/r/places-to-stay.json`);

const { INSTALL } = process.env;
const temporary = INSTALL
  ? undefined
  : mkdtempSync(path.join(tmpdir(), "places-to-stay-"));
const root = INSTALL ?? path.join(temporary, "app");
if (temporary) {
  execSync(
    `npx --yes shadcn@latest init ${gallery}/r/places-to-stay.json -t next -n app -d`,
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
const build = (env = {}) =>
  execFileSync(process.execPath, [next, "build"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NODE_ENV: "production", ...env },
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
  const ended = new Promise((resolve) => server.once("exit", resolve));
  server.kill();
  await ended;
  server = undefined;
}
afterEach(stop);
after(() => {
  if (temporary) rmSync(temporary, { recursive: true, force: true });
  else putBack();
});

const slugs = {
  places: [...places, ...gone].map(({ slug }) => slug),
  owners: withPage.map(({ slug }) => slug),
  ask: ["sent", "not-sent", "not-sent-over", "not-sent-changed"],
  // The pages beside the houses, at the first level.
  pages: ["valley", "keys"],
};

/** Every address that the folder of pages makes, with each house and owner. */
const getAddresses = () =>
  readdirSync(path.join(root, "app"), { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /(^|\/)(page|route)\.tsx?$/.test(file))
    .flatMap((file) => {
      const [last, parent] = file.split("/").slice(0, -1).reverse();
      const folder = `/${file.split("/").slice(0, -1).join("/")}`;
      if (!last?.startsWith("[")) return [folder];
      return slugs[parent ?? "pages"].map((slug) => folder.replace(last, slug));
    });

const long = "x".repeat(4000);
/** What people cut off, bots try and old links still say. */
const broken = [
  "",
  "arrive=2027-06-11",
  "leave=2027-06-14&adults=2",
  "arrive=2027-06-14&leave=2027-06-11",
  "arrive=2020-01-01&leave=2020-01-04",
  "arrive=2027-02-30&leave=2027-03-04",
  "arrive=9999-12-31&leave=99999-01-01",
  "arrive=2027-06-11&arrive=x&leave=2027-06-14&leave=",
  "arrive[]=1&adults[$ne]=1&__proto__=1&constructor=1",
  "adults=0&children=0&dogs=-1",
  "adults=-4&children=1e99&dogs=NaN",
  "adults=4&adults=5&page=0",
  "adults=999999999999999999999",
  "page=99999999&sort=stars&bedrooms=many",
  "area=%3Cscript%3Ealert(1)%3C/script%3E",
  "places=,,,&places=the-mill&places=nowhere",
  "places=the-smithy,the-smithy,last-stop,two-barns,weir-house",
  "places=../../etc/passwd&page=-1",
  "%E0%A4%A&adults=%",
  `places=${long}&area=${long}`,
];

/** A page in Chrome, once everything in it has come. */
async function openPage(chrome, url, colours = "light") {
  const { targetId } = await chrome.send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await chrome.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const send = (method, params) => chrome.send(method, params, sessionId);
  const run = async (expression) => {
    const options = { expression, awaitPromise: true, returnByValue: true };
    return (await send("Runtime.evaluate", options)).result.value;
  };
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-color-scheme", value: colours }],
  });
  await send("Page.navigate", { url });
  for (let turn = 0; ; turn++) {
    const isThere = await run(
      `location.href !== "about:blank" && document.readyState === "complete"
        && document.querySelector("h1") !== null`,
    );
    if (isThere) break;
    assert.ok(turn < 200, `${url} doesn't come`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const close = () => chrome.send("Target.closeTarget", { targetId });
  return { run, close };
}

/** The street of a house, its place on a map or how to get in. */
const tellsWhere =
  /key ?box|lock ?box|"?(latitude|longitude)"?\s*:|geo:\d|maps\.(google|apple)|openstreetmap/i;

async function read(address) {
  const answer = await fetch(address, { redirect: "manual" });
  return { status: answer.status, html: await answer.text(), answer };
}

test("every address of a fresh install opens, also with parameters that are missing or broken", async () => {
  build();
  const { address, getLog } = await start();
  const addresses = [
    ...new Set([
      ...getAddresses(),
      ...meta.demos[0].pages.map((page) => page.path.split("?")[0]),
    ]),
  ];
  assert.ok(addresses.length > 25, addresses.join(" "));
  const failed = [];
  for (const one of addresses) {
    const isPage = !/^\/(ask\/send|llms\.txt)$/.test(one);
    const answers = await Promise.all(
      broken.map((query) => read(`${address}${one}?${query}`)),
    );
    for (const [index, { status, html }] of answers.entries()) {
      const where = `${one}?${broken[index].slice(0, 60)} ${status}`;
      const wanted =
        one === "/404"
          ? [404]
          : one === "/ask/send"
            ? [405]
            : one === "/places"
              ? // Eleven houses are all on the first page.
                [307]
              : [200];
      if (!wanted.includes(status)) failed.push(where);
      else if (status === 200 && isPage) {
        if (html.match(/<h1/g)?.length !== 1) failed.push(`${where} h1`);
        if (/<script>alert\(1\)/.test(html)) failed.push(`${where} script`);
      }
    }
  }
  assert.deepEqual(failed, []);
  assert.doesNotMatch(getLog(), /error|digest|⨯/i);
});

test("no page asks anybody else for anything, or says where a house stands", async () => {
  const { address } = await start();
  const chrome = await openChrome();
  const [hosts, given, wrong] = [new Set(), [], []];
  try {
    for (const one of new Set(getAddresses())) {
      if (/^\/(ask\/send|llms\.txt)$/.test(one)) continue;
      const { run, close } = await openPage(chrome, address + one);
      // To the end of the page, so that what waits for it is asked for too.
      const found = await run(`new Promise((done) => {
        scrollTo(0, document.body.scrollHeight);
        setTimeout(() => done({
          path: location.pathname,
          urls: performance.getEntriesByType("resource").map(({ name }) => name),
          html: document.documentElement.outerHTML,
        }), 700);
      })`);
      if (found.path !== one && one !== "/places") wrong.push(found.path);
      for (const url of found.urls) {
        const { host, protocol, pathname } = new URL(url);
        if (protocol.startsWith("http")) hosts.add(host);
        if (pathname.endsWith(".js")) given.push(url);
      }
      if (tellsWhere.test(found.html)) wrong.push(one);
      await close();
    }
  } finally {
    await chrome.close();
  }
  assert.deepEqual([...hosts], [new URL(address).host]);
  const scripts = [...new Set(given)];
  assert.ok(scripts.length > 5, String(scripts.length));
  for (const url of [...scripts, `${address}/llms.txt`])
    if (tellsWhere.test((await read(url)).html)) wrong.push(url);
  assert.deepEqual(wrong, []);
});

test("a house that was never there is a 404, and one that's gone says so", async () => {
  const { address } = await start();
  for (const one of ["/places/nowhere", "/owners/nowhere", "/ask/yes"])
    assert.equal((await read(`${address}${one}`)).status, 404, one);
  const { status, html } = await read(`${address}/places/${gone[0].slug}`);
  assert.equal(status, 200);
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.ok(html.includes(gone[0].name));
});

test("a page that isn't there is dark too where everything is", async () => {
  const { address } = await start();
  const chrome = await openChrome();
  try {
    for (const one of ["/", "/nowhere", "/places/nowhere", "/a/b"]) {
      const { run, close } = await openPage(chrome, address + one, "dark");
      const isDark = await run(
        `document.documentElement.classList.contains("dark")`,
      );
      assert.equal(isDark, true, one);
      await close();
    }
  } finally {
    await chrome.close();
  }
});

test("whatever is posted to the question gets an answer and no error", async () => {
  const { address, getLog } = await start();
  const send = (body, headers) =>
    fetch(`${address}/ask/send`, {
      method: "POST",
      body,
      headers,
      redirect: "manual",
    });
  const form = (all) => new URLSearchParams(all);
  const type = { "Content-Type": "multipart/form-data; boundary=x" };
  for (const answer of [
    await send(form({})),
    await send(form({ places: "the-smithy", name: "Hanna" })),
    await send(form({ arrive: "x", leave: "y", adults: "-1", email: "@" })),
    await send("{}", { "Content-Type": "application/json" }),
    await send("--x\r\nbroken", type),
    await send(form({ note: "x".repeat(300_000) })),
  ]) {
    assert.equal(answer.status, 303);
    assert.match(answer.headers.get("location"), /^\/ask\/not-sent/);
  }
  assert.doesNotMatch(getLog(), /⨯|TypeError/);
});

test("300 houses from a slow system, and a system that doesn't answer", async () => {
  // Both in one build: which it is stands in the environment.
  const agency = files.get("lib/agency.ts");
  const isOwn = agency.replace('data: "file"', 'data: "own"');
  assert.notEqual(isOwn, agency);
  write("lib/agency.ts", isOwn);
  write(
    "lib/data/own.ts",
    `import { agency } from "../agency";
import { owners } from "../owners";
import { places } from "../places";
import type { Api } from "./api";
import { createFile } from "./file";

const areas = ["Upper", "Lower", "Lake"];
const many = Array.from({ length: 300 }, (_, index) => ({
  ...places[index % places.length],
  slug: \`house-\${index}\`,
  name: \`House \${index}\`,
  area: areas[index % 3],
}));
const file = createFile({ places: many, owners, site: agency });

async function ask<Answer>(get: () => Promise<Answer>) {
  if (process.env.HOUSES === "down")
    return { ok: false, problem: "failed" } as const;
  await new Promise((done) => setTimeout(done, 700));
  return get();
}

export const own: Api = {
  getPlaces: (search) => ask(() => file.getPlaces(search)),
  getPlace: (slug) => ask(() => file.getPlace(slug)),
  getGone: (slug) => ask(() => file.getGone(slug)),
  getSome: (slugs, wish) => ask(() => file.getSome(slugs, wish)),
  getOwners: () => ask(() => file.getOwners()),
};
`,
  );
  build();

  const slow = await start();
  const first = await fetch(slow.address);
  const chunks = [];
  for await (const chunk of first.body.pipeThrough(new TextDecoderStream()))
    chunks.push(chunk);
  const html = chunks.join("");
  // The grey rows are there before the houses, and the houses come after them
  // in the same answer, where they show without scripts too.
  assert.match(chunks[0], /data-loading/);
  assert.doesNotMatch(chunks[0], /id="S:/);
  assert.match(html, /<noscript><style>[^<]*\[hidden\]\[id\^="S:"\]/);
  assert.match(html, /<div hidden(="")? id="S:/);
  assert.match(html, /Upper/);

  const list = await read(`${slow.address}/places?area=Lake&page=2`);
  assert.equal(list.status, 200);
  assert.match(list.html, /House \d+/);
  for (const [one, status] of [
    ["/places/house-7", 200],
    ["/places/house-7?arrive=2027-06-11&leave=2027-06-14&adults=2", 200],
    ["/places/house-999", 404],
    ["/places?page=9999", 200],
    ["/sitemap.xml", 200],
  ])
    assert.equal((await read(`${slow.address}${one}`)).status, status, one);
  assert.doesNotMatch(slow.getLog(), /⨯|TypeError/);
  await stop();

  const down = await start({ HOUSES: "down" });
  for (const one of [
    "/",
    "/places",
    "/places/house-7",
    "/ask?places=house-7",
  ]) {
    const { status, html } = await read(`${down.address}${one}`);
    assert.ok(status < 500, `${one} ${status}`);
    assert.match(html, /didn’t come through/, one);
    // Never those of the example.
    assert.doesNotMatch(html, /Weir House|The Smithy/, one);
  }
  assert.doesNotMatch(down.getLog(), /⨯|TypeError/);
});
