/**
 * Turns the icons of one library into data for the site.
 *
 *   node scripts/icons/convert.mjs <library> <folder of its clone>
 *
 * The clone is read and never run. The same clone, index and list of excluded
 * icons give the same bytes. An icon that can't be represented stops the
 * script before anything is written, unless `by-hand/<library>.json` has a
 * record for it. With --check nothing is written at all. With --out <folder>
 * the data goes there, and the site keeps what it has.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { libraries } from "./libraries.mjs";

const root = path.join(import.meta.dirname, "..", "..");
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { check: { type: "boolean" }, out: { type: "string" } },
});
const [library, clone] = positionals;
const dataFolder = options.out
  ? path.resolve(options.out)
  : path.join(root, "src", "icons", "data");

function stop(...lines) {
  console.error(lines.join("\n"));
  process.exit(1);
}

if (!libraries[library] || !clone) {
  stop(
    "Usage: node scripts/icons/convert.mjs <library> <clone> [--check] [--out <folder>]",
    `Libraries: ${Object.keys(libraries).join(", ")}`,
  );
}

const readText = (...parts) =>
  readFileSync(path.join(...parts), "utf8").replaceAll("\r\n", "\n");
const readJson = (...parts) => JSON.parse(readText(...parts));

/** The commit a clone is at, read from its files. */
function readCommit(folder) {
  const head = readText(folder, ".git", "HEAD").trim();
  if (!head.startsWith("ref: ")) return head;
  const ref = head.slice("ref: ".length);
  if (existsSync(path.join(folder, ".git", ref))) {
    return readText(folder, ".git", ref).trim();
  }
  const packed = readText(folder, ".git", "packed-refs").split("\n");
  return packed.find((line) => line.endsWith(` ${ref}`))?.split(" ")[0];
}

/** Tells which icons must not ship: some by id, others by their style. */
function readExcluded(index) {
  const excluded = readJson(root, "docs", "icons", "excluded.json");
  const ids = new Set(excluded.flatMap(({ id }) => id ?? []));
  const styles = new Set(excluded.flatMap(({ style }) => style ?? []));
  const unknown = [
    ...ids.difference(new Set(index.map(({ id }) => id))),
    ...styles.difference(new Set(index.map(({ style }) => style))),
  ];
  if (unknown.length > 0) {
    stop(`excluded.json names unknown icons or styles: ${unknown.join(", ")}`);
  }
  return ({ id, style }) => ids.has(id) || styles.has(style);
}

const { commit, folders, toFile, read } = libraries[library];
const foundCommit = readCommit(clone);
if (foundCommit !== commit) {
  stop(`${library} is at ${foundCommit}, but ${commit} was checked`);
}

const index = readJson(root, "docs", "icons", "index.json");
const isExcluded = readExcluded(index);
const entries = index.filter((entry) => entry.library === library);

const handFile = path.join(import.meta.dirname, "by-hand", `${library}.json`);
const byHand = existsSync(handFile) ? readJson(handFile) : {};

/* Icons whose library cuts them at the edge of their box, although a part only
   swings or grows past it, by 0.2 to 4 units of 24. That was measured in the
   browser on the pixels of a whole pass, line width included. Not in the list
   is what goes further, because it leaves or enters through the edge. */
const cut = new Set(
  readJson(import.meta.dirname, "overflow.json")[library] ?? [],
);

const problems = [];
const expected = new Set(entries.map(toFile));
for (const folder of folders) {
  for (const name of readdirSync(path.join(clone, folder))) {
    const file = `${folder}/${name}`;
    if (/\.(tsx|json)$/.test(name) && !expected.has(file)) {
      // The folder's own list of its icons isn't one.
      if (!/^index\./.test(name)) problems.push(`${file} is not in the index`);
    }
  }
}

const records = [];
let handCount = 0;
for (const entry of entries) {
  if (isExcluded(entry)) continue;
  const start = {
    id: entry.id,
    ...(cut.has(entry.slug) && { overflow: true }),
  };
  if (byHand[entry.slug]) {
    records.push({ ...start, ...byHand[entry.slug] });
    handCount++;
    continue;
  }
  const file = toFile(entry);
  try {
    const record = read(readText(clone, file), file);
    records.push({ ...start, ...record });
  } catch (error) {
    problems.push(`${entry.id}: ${error.message}`);
  }
}
const slugs = new Set(entries.map(({ slug }) => slug));
for (const [file, names] of [
  [`by-hand/${library}.json`, Object.keys(byHand)],
  ["overflow.json", cut],
]) {
  for (const slug of names) {
    if (!slugs.has(slug)) problems.push(`${file}: ${slug} is not in the index`);
  }
}
if (problems.length > 0) {
  stop(...problems, `${problems.length} problems, nothing written`);
}

records.sort((a, b) => (a.id < b.id ? -1 : 1));
const toLines = (items) =>
  items.map((item) => `${JSON.stringify(item)}\n`).join("");
const isDrawn = new Map([[library, new Set(records.map(({ id }) => id))]]);
const files = new Map([[`${library}.jsonl`, toLines(records)]]);
for (const other of Object.keys(libraries)) {
  const file = path.join(dataFolder, `${other}.jsonl`);
  if (other === library || !existsSync(file)) continue;
  const text = readText(file);
  files.set(`${other}.jsonl`, text);
  const ids = text
    .trimEnd()
    .split("\n")
    .map((line) => JSON.parse(line).id);
  isDrawn.set(other, new Set(ids));
}

/* The library order decides which version of an icon is shown first. Within a
   library, the order of the index is kept. */
const shown = Object.keys(libraries).flatMap((name) =>
  index.filter(
    (entry) => entry.library === name && isDrawn.get(name)?.has(entry.id),
  ),
);
const served = shown.filter(isExcluded);
if (served.length > 0) {
  stop(
    `Convert these libraries again, they hold excluded icons: ${served.map(({ id }) => id).join(", ")}`,
  );
}
files.set(
  "index.jsonl",
  toLines(
    shown.map((entry) => ({
      id: entry.id,
      slug: libraries[entry.library].toSlug(entry.slug),
      name: entry.name,
      library: entry.library,
      style: entry.style,
      category: entry.category,
      concept: entry.concept,
      keywords: entry.keywords,
      motion: entry.motion,
      source: entry.source,
    })),
  ),
);

const hash = createHash("sha256");
for (const name of [...files.keys()].sort()) {
  hash.update(name).update(files.get(name));
}
files.set(
  "version.json",
  `${JSON.stringify({ version: hash.digest("hex").slice(0, 12) })}\n`,
);

if (!options.check) {
  mkdirSync(dataFolder, { recursive: true });
  for (const [name, text] of files) {
    writeFileSync(path.join(dataFolder, name), text);
  }
}

const left = entries.length - records.length;
const size = Math.round(
  Buffer.byteLength(files.get(`${library}.jsonl`)) / 1024,
);
process.stdout.write(
  `${library}: ${records.length} of ${entries.length} icons, ${handCount} by hand, ${left} left out, ${size} KB\n`,
);
process.stdout.write(
  `All libraries: ${shown.length} icons${options.check ? ", not written" : ""}\n`,
);
