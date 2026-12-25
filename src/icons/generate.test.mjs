import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import test from "node:test";
import ts from "typescript";
import { toRunnable } from "./testing.mjs";

const { getIconCode, getIconCodeFile } = await import("./code.ts");
const { getDrawing, getIcons } = await import("./data.ts");
const { toComponentName } = await import("./generate.ts");
const { scaleStrokes } = await import("./stroke.ts");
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

/** Checks a file written in the root of the project, with others beside it. */
function check(files) {
  const root = process.cwd().replaceAll("\\", "/");
  const texts = new Map(
    Object.entries(files).map(([name, text]) => [`${root}/${name}`, text]),
  );
  const options = {
    allowJs: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    skipLibCheck: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (name) => texts.has(name) || fileExists(name);
  host.readFile = (name) => texts.get(name) ?? readFile(name);
  host.getSourceFile = (name, target, ...rest) =>
    texts.has(name)
      ? ts.createSourceFile(name, texts.get(name), target)
      : getSourceFile(name, target, ...rest);
  const program = ts.createProgram([...texts.keys()], options, host);
  return ts
    .getPreEmitDiagnostics(program)
    .map(({ messageText }) =>
      ts.flattenDiagnosticMessageText(messageText, " "),
    );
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

test("a TypeScript project can use either file", async () => {
  const { code: icon, component } = await getIconCode(samples[0], "js");
  const { code: typed } = await getIconCode(samples[0], "ts");
  const use = (props) => `
    import { ${component} as A } from "./js-icon";
    import { ${component} as B } from "./ts-icon";
    export const both = [<A ${props} />, <B ${props} />];
  `;
  const files = { "js-icon.jsx": icon, "ts-icon.tsx": typed };
  const errors = check({
    ...files,
    "use.tsx": use(""),
    "use-all.tsx": use('size={20} label="Alerts" className="a" ref={() => {}}'),
    "use-wrong.tsx": use("label={1}"),
  });
  // Only the wrong label, once for each file.
  assert.equal(errors.length, 2, errors.join("\n"));
  for (const error of errors) assert.match(error, /number.*string/);
});

test("a line width changes the file", async () => {
  const { code, stroke } = await getIconCode(samples[0], "ts", 1.25);
  assert.match(code, /strokeWidth="1.25"/);
  assert.equal(stroke, 2);
});

test("a line width reaches every part, also in the coloured code", () => {
  const code =
    '<b strokeWidth="2" x="&2" />;\nconst a = { strokeWidth: [2, 1.5], x: 2 };';
  const html =
    '<i a="2">&#x3C;b</i> strokeWidth=<i>"2"</i> x="&#x26;2" />;\nconst a = { strokeWidth: [<i>2</i>, <i>1.5</i>], x: <i>2</i> };';
  const thin = scaleStrokes({ code, html }, 0.5);
  assert.equal(
    thin.code,
    '<b strokeWidth="1" x="&2" />;\nconst a = { strokeWidth: [1, 0.75], x: 2 };',
  );
  assert.equal(
    thin.html,
    '<i a="2">&#x3C;b</i> strokeWidth=<i>"1"</i> x="&#x26;2" />;\nconst a = { strokeWidth: [<i>1</i>, <i>0.75</i>], x: <i>2</i> };',
  );
});

test("the coloured code says the same as the code", async () => {
  for (const language of ["ts", "js"]) {
    const { code, html } = await getIconCodeFile(samples[2], language, 1.25);
    const text = html
      .replace(/<[^>]*>/g, "")
      .replace(/&#x([0-9A-F]+);/gi, (_, hex) =>
        String.fromCodePoint(Number.parseInt(hex, 16)),
      );
    assert.equal(text, code.trimEnd());
  }
});

test("people get the page of an icon, and its licences as words", async () => {
  const { code } = await getIconCode(samples[0]);
  assert.match(
    code,
    /from Lucide Animated \(MIT and ISC\): https:\/\/lucide-animated\.com\/icons\/bell\n/,
  );
});

test("a label makes the icon an image, without one it is hidden", async () => {
  const { code, component } = await getIconCode(samples[0], "js");
  const { [component]: Icon } = await load(code);
  const named = renderToString(createElement(Icon, { label: "Alerts" }));
  assert.match(named, /role="img" aria-label="Alerts"/);
  assert.doesNotMatch(named, /aria-hidden/);
  assert.match(renderToString(createElement(Icon)), /aria-hidden="true"/);
});

test("a component is named after its icon and library", () => {
  for (const [library, style, name] of [
    ["lucide-animated", "lucide-line", "BellIcon"],
    ["animateicons", "lucide-line", "AnimateBellIcon"],
    ["animateicons", "hugeicons-line", "AnimateHugeBellIcon"],
    ["kubai", "kubai-line", "KubaiLineBellIcon"],
    ["kubai", "kubai-two-tone", "KubaiTwoToneBellIcon"],
  ]) {
    assert.equal(toComponentName({ slug: "bell", library, style }), name);
  }
  // A name can't start with a digit.
  const cube = { slug: "3d-cube", library: "lucide-animated" };
  assert.equal(
    toComponentName({ ...cube, style: "lucide-line" }),
    "Icon3dCube",
  );
});

test("no two icons share a component name", () => {
  const byName = Map.groupBy(getIcons(), toComponentName);
  for (const [name, icons] of byName) {
    assert.equal(icons.length, 1, `${name}: ${icons.map(({ id }) => id)}`);
    assert.match(name, /^[A-Z][A-Za-z0-9]*$/);
  }
});
