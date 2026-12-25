import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import "./library.mjs";

/* An app as a template: what the registry makes of it, and the preview. */

// The catalog needs the bundler, and this only needs one part from it.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier !== "./catalog") return next(specifier, context);
    const part = `({ name, title: "A " + name, category: "Buttons" })`;
    const code = `export const findEntry = (name) => ${part};`;
    return {
      url: `data:text/javascript,${encodeURIComponent(code)}`,
      shortCircuit: true,
    };
  },
});

const desk = {
  "app/(app)/today/page.tsx": `import { getRows } from "../../../lib/data";
import { Button } from "@/library/button/button";
export default function Page() { return <Button>{getRows()}</Button>; }`,
  "app/(app)/notes/[id]/loading.tsx": `export default function Loading() { return null; }`,
  "lib/data/index.ts": `import "server-only";
export const getRows = () => 3;`,
  "lib/app-type.ts": `export type App = { name: string };`,
  "lib/leftovers.ts": `import { getReport } from "@/templates/shared/lib/find-leftovers";
export const report = getReport([]);`,
};

const home = process.cwd();
const folder = mkdtempSync(path.join(tmpdir(), "magpie-"));
for (const place of [
  "src/themes",
  "src/app/globals.css",
  "src/templates/shared",
]) {
  cpSync(path.join(home, place), path.join(folder, place), { recursive: true });
}
for (const [file, code] of Object.entries(desk)) {
  const full = path.join(folder, "src/templates/desk/install", file);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, code);
}
process.chdir(folder);
after(() => {
  process.chdir(home);
  rmSync(folder, { recursive: true });
});

const { getInitCommand, getTemplateItem, getTemplateMarkdown } =
  await import("./template-item.ts");
const { defineTemplate, getWebsiteSteps } =
  await import("./define-template.ts");
const { getOwnSearch, getSiteHref, keepSettings } =
  await import("./preview.ts");
const { findMadeUp, getReport } =
  await import("../templates/shared/lib/find-leftovers.ts");

const app = {
  name: "desk",
  ...defineTemplate({
    kind: "app",
    title: "Desk",
    description: "An app.",
    tags: ["app"],
    whenToUse: ["Often."],
    whenNotToUse: ["Seldom."],
    notes: ["A note."],
    version: "1.0.0",
    added: "2026-12-26",
    updated: "2026-12-26",
    demos: [
      {
        name: "desk",
        title: "Desk",
        theme: "default",
        now: "2026-12-26T06:00Z",
        pages: [{ path: "/today", title: "Today" }],
      },
    ],
    mainFile: "lib/app.ts",
    typeFiles: ["lib/app-type.ts"],
    steps: ["`lib/app.ts`: the name.", "See {magpie}/r/, with {themes}."],
    questions: ["What is one row?", "Who may see it?"],
    states: [
      { name: "ready", title: "As it is" },
      { name: "failed", title: "It didn't come" },
    ],
    nextSteps: "Go on.",
  }),
};

test("folders in brackets and files for the server go along", async () => {
  const item = await getTemplateItem(app);
  const targets = Object.fromEntries(
    item.files.map(({ target, type }) => [target, type]),
  );
  assert.deepEqual(targets, {
    "app/(app)/notes/[id]/loading.tsx": "registry:file",
    "app/(app)/today/page.tsx": "registry:page",
    "@lib/app-type.ts": "registry:lib",
    "@lib/data/index.ts": "registry:lib",
    "@lib/find-leftovers.ts": "registry:lib",
    "@lib/leftovers.ts": "registry:lib",
  });
  assert.equal(item.registryDependencies.length, 1);
  const door = item.files.find(({ target }) => target.includes("data"));
  assert.match(door.content, /^import "server-only";/);
});

test("a template says what to do in its own words", async () => {
  assert.match(getInitCommand(app), / -n my-app -d$/);
  assert.match(getInitCommand({ name: "x" }), / -n client-site -d$/);
  const text = await getTemplateMarkdown(app);
  assert.doesNotMatch(text, /photo|client|the form|favicon|\bsite,|\{\w+\}/i);
  assert.match(
    text,
    /1\. `lib\/app\.ts`: the name\.\n2\. See http:\S+\/r\/, with .*default/,
  );
  assert.match(
    text,
    /## Ask first[^#]*1\. What is one row\?\n2\. Who may see it\?/,
  );
  assert.ok(text.indexOf("## Ask first") < text.indexOf("## Order of work"));
  assert.match(text, /## States[^#]*`failed` It didn't come/);
  assert.match(text, /\/site\/desk\/today\n/);
  assert.match(text, /## Parts in it\n\n- \[A button\]/);
});

test("a website has neither questions nor states, unless it says so", async () => {
  const { kind, questions, states, ...rest } = app;
  assert.ok(kind && questions && states);
  const steps = getWebsiteSteps({
    mainFile: "lib/app.ts",
    facts: "Facts.",
    form: "Set it.",
  });
  const text = await getTemplateMarkdown({ ...rest, steps });
  assert.doesNotMatch(text, /## (Ask first|States|Parts)/);
  assert.match(
    text,
    /\n1\. `lib\/app\.ts`: Facts\.\n2\. Photos:[^#]*\n4\. The form: Set it\.\n5\.[^#]*\n6\. /,
  );
});

test("the state stays while somebody clicks through, and filters don't", () => {
  const search = "?state=failed&demo=desk&kind=broken&page=2";
  assert.equal(
    keepSettings("/site/desk/notes?kind=to-do", search),
    "/site/desk/notes?kind=to-do&demo=desk&state=failed",
  );
  assert.equal(
    keepSettings("/site/desk/notes?state=ready", search),
    "/site/desk/notes?state=ready&demo=desk",
  );
  assert.equal(getOwnSearch(search), "kind=broken&page=2");
  assert.equal(getSiteHref("desk", "/"), "/site/desk");
  assert.equal(getSiteHref("desk", "/today"), "/site/desk/today");
});

test("made-up things are found in anything, under a headline of its own", () => {
  const found = findMadeUp({
    people: [{ phone: "(541) 555-0142" }, { email: "a@desk.example" }],
    logo: "/5415550142.png",
  });
  assert.deepEqual(
    found.map(({ text }) => text),
    [
      "A made-up phone number: people.0.phone",
      "An address that ends in .example: people.1.email",
    ],
  );
  const words = { headline: "Not yet:", nothingLeft: "Ready." };
  assert.match(getReport(found, words), /^Not yet:\n {2}- A made-up phone/);
  assert.equal(getReport([], words), "Ready.");
});
