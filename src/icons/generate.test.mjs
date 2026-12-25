import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import test from "node:test";
import ts from "typescript";
import { toRunnable } from "./testing.mjs";

const { getIconCode } = await import("./code.ts");
const { getDrawing } = await import("./data.ts");
const { toComponentName } = await import("./generate.ts");
const { getNotices, getNoticeText, libraries, licenceTexts } =
  await import("./licences.ts");
const { IconPlayer } = await import("./icon-player.tsx");

// A plain one, steps, a pattern with an id, text, a morph and a group.
const samples = [
  "bell",
  "phone-call",
  "construction",
  "wifi-low",
  "laugh",
  "cloud-rain",
].map((slug) => `lucide-animated-${slug}`);

function getErrors(code, name) {
  const { diagnostics } = ts.transpileModule(code, {
    fileName: name,
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      target: ts.ScriptTarget.ESNext,
    },
  });
  return diagnostics.map(({ messageText }) => messageText);
}

/** Runs a copied file. Its imports are looked up from here. */
async function load(code) {
  const text = toRunnable(code).replace(
    /from "([^."][^"]*)"/g,
    (_, name) => `from "${import.meta.resolve(name)}"`,
  );
  return import(`data:text/javascript,${encodeURIComponent(text)}`);
}

for (const id of samples) {
  test(`${id}: the copied files parse, run and look like the site's`, async () => {
    const typescript = await getIconCode(id, "ts");
    const javascript = await getIconCode(id, "js");
    assert.deepEqual(getErrors(typescript.code, "icon.tsx"), []);
    assert.deepEqual(getErrors(javascript.code, "icon.jsx"), []);
    assert.doesNotMatch(javascript.code, /\binterface\b|: Variants|\bas SVG/);
    assert.deepEqual(typescript.packages.length, 1);

    const shown = renderToString(
      createElement(IconPlayer, { drawing: getDrawing(id) }),
    );
    for (const { code, component } of [typescript, javascript]) {
      const { [component]: Icon } = await load(code);
      // The ids are different for each one on a page.
      const plain = (html) => html.replaceAll(/_R_\w*_/g, "id");
      assert.equal(plain(renderToString(createElement(Icon))), plain(shown));
    }
  });
}

test("every copied file carries its source and the full licences once", async () => {
  const { code } = await getIconCode(samples[0]);
  // The installer drops a comment above "use client".
  assert.match(
    code,
    /^"use client";\n\n\/\/ Bell from Lucide Animated .*https:/,
  );
  for (const holder of [
    "Copyright (c) 2024-2026 pqoqubbw",
    "Copyright (c) 2026 Lucide Icons and Contributors",
    "Copyright (c) 2013-present Cole Bemis",
    "Permission is hereby granted, free of charge",
    "Permission to use, copy, modify, and/or distribute",
  ]) {
    assert.equal(code.split(holder).length, 2, holder);
  }
});

test("the licences are the ones in the collection's notices", () => {
  const file = new URL(
    "../../docs/icons/THIRD_PARTY_NOTICES.md",
    import.meta.url,
  );
  const collected = readFileSync(file, "utf8").replace(/\s+/g, " ");
  for (const { text } of Object.values(licenceTexts)) {
    assert.ok(collected.includes(text.replace(/\s+/g, " ")));
  }
  for (const [library, { styles }] of Object.entries(libraries)) {
    for (const style of Object.keys(styles)) {
      for (const { copyright } of getNotices(library, style)) {
        assert.ok(collected.includes(copyright), copyright);
      }
    }
  }
  const kubai = getNoticeText("kubai", "kubai-line");
  for (const holder of [
    "Kubai087",
    "Lucide Icons",
    "Cole Bemis",
    "Hugeicons",
  ]) {
    assert.ok(kubai.includes(holder), holder);
  }
  assert.equal(kubai.split("Permission is hereby granted").length, 2);
});

test("a line width changes the file", async () => {
  const { code, stroke } = await getIconCode(samples[0], "ts", 1.25);
  assert.match(code, /strokeWidth="1.25"/);
  assert.equal(stroke, 2);
});

test("a label makes the icon an image, without one it is hidden", async () => {
  const { code, component } = await getIconCode(samples[0], "js");
  const { [component]: Icon } = await load(code);
  const named = renderToString(createElement(Icon, { label: "Alerts" }));
  assert.match(named, /role="img" aria-label="Alerts"/);
  assert.doesNotMatch(named, /aria-hidden/);
  assert.match(renderToString(createElement(Icon)), /aria-hidden="true"/);
});

test("names that start with a digit still make a component", () => {
  assert.equal(toComponentName("bell-ring"), "BellRingIcon");
  assert.equal(toComponentName("3d-cube"), "Icon3dCube");
});
