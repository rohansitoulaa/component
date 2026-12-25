import assert from "node:assert/strict";
import test from "node:test";
import { entries } from "./library.mjs";

const { getMarkdown, getRegistryItem, getUsedComponents } =
  await import("./item.ts");
const { getComponents, getPackages, readSource, readUsage, toJavaScript } =
  await import("./source.ts");

const get = (name) => entries.find((entry) => entry.name === name);
const sections = entries.filter(({ category }) => category === "Sections");

test("a section brings along the components it uses", async () => {
  const item = await getRegistryItem(get("header-simple"));
  assert.equal(item.type, "registry:block");
  assert.deepEqual(item.registryDependencies, [
    "http://localhost:3100/r/button.json",
    "http://localhost:3100/r/copy-button.json",
    "http://localhost:3100/r/icon-button.json",
  ]);
  const [file] = item.files;
  assert.equal(file.type, "registry:block");
  assert.equal(file.target, "@components/sections/header-simple.tsx");
  assert.match(file.content, /from "@\/components\/ui\/icon-button"/);
  assert.doesNotMatch(file.content, /@\/library\//);
});

test("a component is installed as before", async () => {
  const item = await getRegistryItem(get("button"));
  assert.equal(item.type, "registry:ui");
  assert.equal(item.files[0].target, "@ui/button.tsx");
  assert.deepEqual(item.registryDependencies, []);
});

test("a component that isn't a section can't import another one", () => {
  const source = 'import { Button } from "@/components/ui/button";';
  assert.throws(
    () => getUsedComponents(get("card"), source),
    /card: only a section can import other components, and this imports button/,
  );
  assert.deepEqual(getUsedComponents(get("header-simple"), source), ["button"]);
});

test("no component imports what isn't installed with it", async () => {
  for (const entry of entries) {
    const source = await readSource(entry.name);
    getPackages(source);
    for (const name of getUsedComponents(entry, source)) {
      assert.ok(get(name), `${entry.name} imports ${name}`);
      assert.notEqual(get(name).category, "Sections", entry.name);
    }
  }
});

test("other files of this site can't be imported", () => {
  for (const from of ["@/gallery/demo", "./helper", "@/library/a/b"]) {
    assert.throws(
      () => getPackages(`import { x } from "${from}";`),
      /is not installed with the component/,
    );
  }
});

test("npm packages of a used component come with that component", () => {
  const source =
    'import { Button } from "@/components/ui/button";\nimport { motion } from "motion/react";';
  assert.deepEqual(getComponents(source), ["button"]);
  assert.match(getPackages(source).join(), /^motion@[^,]+$/);
});

test("the JavaScript version imports the same components", async () => {
  for (const { name } of sections) {
    const source = await readSource(name);
    const script = await toJavaScript(source);
    assert.deepEqual(getComponents(script), getComponents(source), name);
    assert.doesNotMatch(script, /\binterface\b|\bas const\b|import type/, name);
  }
});

test("the usage of a section imports from its own folder", async () => {
  const usage = await readUsage("header-simple", "sections");
  assert.match(usage, /"@\/components\/sections\/header-simple"/);
  assert.match(await readUsage("button"), /"@\/components\/ui\/button"/);
});

test("the page for agents says where it goes and what comes along", async () => {
  const page = await getMarkdown(get("header-simple"));
  assert.match(page, /Adds `components\/sections\/header-simple\.tsx`/);
  assert.match(
    page,
    /Also installs \[button\].*\[copy-button\].*\[icon-button\]/,
  );
  assert.doesNotMatch(await getMarkdown(get("button")), /Also installs/);
});
