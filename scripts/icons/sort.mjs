// Builds the animated icon index from the notes in the vault.
// node scripts/icons/sort.mjs "<vault>/Animation Components" docs/icons/index.json [--report file.json]
// Same notes and same categories.mjs give the same bytes. Any failed check exits 1 and writes nothing.
import fs from "node:fs";
import path from "node:path";
import {
  ALIASES, BRANDS, CATEGORIES, EXCEPTIONS, LICENCES, NAME_WORDS, NOT_A_BASE, OVERRULED, PLACED, RENAMED,
  SLUG_CONCEPTS, VARIANTS,
} from "./categories.mjs";

const [notesDir, outFile, flag, reportFile] = process.argv.slice(2);
if (!notesDir || !outFile) {
  console.error('Usage: node scripts/icons/sort.mjs "<vault>/Animation Components" <output.json>');
  process.exit(2);
}

const NOTES = [
  { file: "Lucide Animated Icon Catalog.md", library: "lucide-animated", expected: 469 },
  { file: "AnimateIcons Icon Catalog.md", library: "animateicons", expected: 1500 },
  { file: "Titanic Animated Icons.md", library: "titanic", expected: 61 },
  { file: "Kubai Animated Icons - Layered.md", library: "kubai", style: "kubai-layered", expected: 3168 },
  { file: "Kubai Animated Icons - Two-tone.md", library: "kubai", style: "kubai-two-tone", expected: 822 },
  { file: "Kubai Animated Icons - Line.md", library: "kubai", style: "kubai-line", expected: 1463 },
];
const STYLE_TOTALS = { "lucide-line": 999, "hugeicons-line": 501 };
const TOTAL = 7483;

const ROW = {
  "lucide-animated": /^- \*\*.+?\*\* \(`(?<slug>.+?)`\): (?<motion>.*) Useful for (?<words>.*?)\. \[Docs\]\((?<source>.+?)\) · \[Registry\]\((?<registry>.+?)\)$/,
  animateicons: /^- \*\*.+?\*\* `(?<slug>.+?)`: For (?<words>.*?)\. Motion: (?<motion>.*) \[Registry\]\((?<registry>.+?)\) · \[Source\]\((?<source>.+?)\)$/,
  titanic: /^- \*\*(?<slug>.+?)\*\*: (?<purpose>.*?)\. (?<motion>.*) \[Titanic source\]\((?<source>.+?)\)$/,
  kubai: /^- \*\*(?<slug>.+?)\*\*: [^;]*?(?:; (?<words>.*?))?\. Motion: (?<motion>.*?) \[(?:Base )?[Ss]ource\]\((?<source>.+?)\)(?: - \[(?<addon>Badge|Slash) source\]\((?<addonSource>.+?)\))?$/,
};

const problems = [];
const rows = [];
for (const note of NOTES) {
  const lines = fs.readFileSync(path.join(notesDir, note.file), "utf8").split(/\r?\n/);
  let heading = "";
  let raw = 0;
  let parsed = 0;
  for (const line of lines) {
    if (line.startsWith("## ")) heading = line.slice(3).trim();
    if (!/^\s*[-*] \*\*/.test(line)) continue;
    raw++;
    const match = line.match(ROW[note.library]);
    if (!match) { problems.push(`${note.file}: cannot read row: ${line.slice(0, 160)}`); continue; }
    parsed++;
    rows.push({ ...match.groups, note, heading });
  }
  if (raw !== parsed) problems.push(`${note.file}: ${raw} rows, ${parsed} read`);
  if (raw !== note.expected) problems.push(`${note.file}: ${raw} rows, expected ${note.expected}`);
}

const cleanWords = (text) =>
  [...new Set((text ?? "").split(",").map((w) => w.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean))];

// Hugeicons numbers its redraws (wallet-0-1). That number is part of the slug, not of the idea.
const isHuge = (row) => row.slug.startsWith("hu-");
const plainSlug = (row) => {
  if (row.note.library !== "animateicons") return row.slug;
  const slug = row.slug.slice(3);
  return isHuge(row) ? slug.replace(/-0-\d$/, "") : slug;
};

const title = (row) => {
  let slug = row.note.library === "animateicons" ? row.slug.slice(3) : row.slug;
  if (row.slug === "hu-office-3-6-5") slug = "office-365";
  if (isHuge(row)) slug = slug.replace(/-0-(\d)$/, "-$1");
  if (row.note.library === "lucide-animated" || row.note.library === "animateicons") slug = slug.replace(/-0-1$/, "-0 to 1").replace(/-1-0$/, "-1 to 0");
  return slug.split("-").map((w) => NAME_WORDS[w] ?? w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
};

const alias = (slug) => ALIASES[slug] ?? slug;

// Every idea known without looking at its ending: Kubai's own icons and the hand-placed ones.
const kubaiHeading = new Map();
for (const row of rows) {
  if (row.note.library !== "kubai" || row.addon) continue;
  const concept = alias(row.slug);
  // An icon with its own name wins over a second spelling of it.
  if (!kubaiHeading.has(concept) || row.slug === concept) kubaiHeading.set(concept, RENAMED[row.heading] ?? row.heading);
}
const overruled = new Map(OVERRULED.flatMap(([category, , icons]) => icons.map((i) => [alias(i), category])));
const placed = new Map(Object.entries(PLACED).flatMap(([category, icons]) => icons.map((i) => [i, category])));
const known = (concept) => BRANDS.has(concept) || overruled.has(concept) || placed.has(concept) || kubaiHeading.has(concept);

const endings = Object.keys(VARIANTS).sort((a, b) => b.length - a.length);
const splitVariant = (slug) => {
  for (const ending of endings) {
    if (!slug.endsWith(`-${ending}`)) continue;
    const base = alias(slug.slice(0, -ending.length - 1));
    if (!NOT_A_BASE.test(base) && known(base)) return { base, variant: VARIANTS[ending] };
  }
  return null;
};

const describe = (row) => {
  const special = SLUG_CONCEPTS[`${row.note.library}/${row.slug}`];
  if (row.addon) {
    const variant = row.addonSource.match(/([^/]+)\.js$/)[1];
    const ending = row.addon === "Slash" ? "off" : variant;
    const base = alias(row.source.match(/([^/]+)\.js$/)[1]);
    return { concept: `${base}-${VARIANTS[ending] ?? ending}`, base, variant: VARIANTS[ending] ?? ending };
  }
  const slug = special ?? alias(plainSlug(row));
  const split = splitVariant(slug);
  if (split) return { concept: `${split.base}-${split.variant}`, ...split };
  return { concept: slug };
};

const place = ({ concept, base }) => {
  if (BRANDS.has(concept)) return "Brands";
  if (EXCEPTIONS[concept]) return EXCEPTIONS[concept][0];
  const own = base ?? concept;
  // A badge on a badge version (cloud-upload-alert) follows the icon it sits on.
  return overruled.get(own) ?? placed.get(own) ?? kubaiHeading.get(own) ?? (EXCEPTIONS[own]?.[0]);
};

const entries = rows.map((row) => {
  const { library } = row.note;
  const style = row.note.style ?? (library === "titanic" ? "titanic-line" : library === "animateicons" && isHuge(row) ? "hugeicons-line" : "lucide-line");
  const about = describe(row);
  const entry = {
    id: `${library === "kubai" ? style : library}-${row.slug}`,
    slug: row.slug,
    name: title(row),
    library,
    style,
    category: place(about),
    concept: about.concept,
  };
  if (about.base) { entry.base = about.base; entry.variant = about.variant; }
  entry.keywords = cleanWords(row.words);
  if (row.purpose) entry.purpose = row.purpose;
  entry.motion = row.motion.trim();
  entry.licence = LICENCES[`${library}/${style}`] ?? LICENCES[library];
  entry.source = row.source;
  if (row.addonSource) entry.badgeSource = row.addonSource;
  if (row.registry) entry.registry = row.registry;
  return entry;
});

// Icons whose note lists no search words borrow them from the same idea elsewhere, in their own field.
const wordsFor = new Map();
for (const e of entries) {
  if (!wordsFor.has(e.concept)) wordsFor.set(e.concept, new Set());
  for (const w of e.keywords) wordsFor.get(e.concept).add(w);
}
for (const e of entries) {
  if (e.keywords.length) continue;
  const own = wordsFor.get(e.concept);
  const borrowed = own.size ? own : (wordsFor.get(e.base) ?? new Set());
  if (borrowed.size) e.synonyms = [...borrowed].sort();
}

// Checks
if (entries.length !== TOTAL) problems.push(`${entries.length} entries, expected ${TOTAL}`);
for (const [style, expected] of Object.entries(STYLE_TOTALS)) {
  const n = entries.filter((e) => e.library === "animateicons" && e.style === style).length;
  if (n !== expected) problems.push(`animateicons ${style}: ${n}, expected ${expected}`);
}
const ids = new Set();
const conceptCategories = new Map();
for (const e of entries) {
  if (ids.has(e.id)) problems.push(`duplicate id ${e.id}`);
  ids.add(e.id);
  for (const field of ["id", "slug", "name", "library", "style", "category", "concept", "motion", "licence", "source"]) {
    if (!e[field]) problems.push(`${e.id}: no ${field} (concept ${e.concept})`);
  }
  // Some notes list no words. Empty is honest there; a lost list is not.
  if (!Array.isArray(e.keywords)) problems.push(`${e.id}: no keywords list`);
  if (e.category && !(e.category in CATEGORIES)) problems.push(`${e.id}: unknown category ${e.category}`);
  if (Boolean(e.base) !== Boolean(e.variant)) problems.push(`${e.id}: base without variant`);
  if (!conceptCategories.has(e.concept)) conceptCategories.set(e.concept, new Set());
  conceptCategories.get(e.concept).add(e.category);
}
for (const [concept, cats] of conceptCategories) {
  if (cats.size > 1) problems.push(`${concept} is in ${[...cats].join(" and ")}`);
}
const categoryOf = new Map(entries.map((e) => [e.concept, e.category]));
for (const e of entries) {
  if (e.base && categoryOf.has(e.base) && categoryOf.get(e.base) !== e.category && !EXCEPTIONS[e.concept] && !EXCEPTIONS[e.base]) {
    problems.push(`${e.concept} (${e.category}) left its base ${e.base} (${categoryOf.get(e.base)}) without a reason`);
  }
}
for (const c of [...overruled.keys(), ...placed.keys(), ...BRANDS, ...Object.keys(EXCEPTIONS)]) {
  if (!conceptCategories.has(c)) problems.push(`categories.mjs names ${c}, which no icon uses`);
}
for (const key of Object.keys(SLUG_CONCEPTS)) {
  if (!entries.some((e) => `${e.library}/${e.slug}` === key)) problems.push(`SLUG_CONCEPTS names ${key}, which does not exist`);
}
for (const c of placed.keys()) if (kubaiHeading.has(c) || overruled.has(c)) problems.push(`${c} is placed twice`);

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s), nothing written.`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `[\n${entries.map((e) => JSON.stringify(e)).join(",\n")}\n]\n`);

const libraries = [...new Set(NOTES.map((n) => n.library))];
console.log(`| Category | ${libraries.join(" | ")} | Total |`);
console.log(`| --- | ${libraries.map(() => "---: |").join(" ")} ---: |`);
const count = (list) => libraries.map((l) => list.filter((e) => e.library === l).length);
for (const category of Object.keys(CATEGORIES)) {
  const list = entries.filter((e) => e.category === category);
  console.log(`| ${category} | ${count(list).join(" | ")} | ${list.length} |`);
}
console.log(`| **Total** | ${count(entries).join(" | ")} | ${entries.length} |`);
const conceptLibraries = new Map();
for (const e of entries) conceptLibraries.set(e.concept, (conceptLibraries.get(e.concept) ?? new Set()).add(e.library));
const spread = [1, 2, 3, 4].map((n) => [...conceptLibraries.values()].filter((s) => s.size === n).length);
console.log(`\nConcepts: ${conceptLibraries.size}; in 1, 2, 3, 4 libraries: ${spread.join(", ")}`);
console.log(`Without keywords: ${entries.filter((e) => !e.keywords.length).length}, of which with synonyms: ${entries.filter((e) => e.synonyms).length}`);
if (flag === "--report" && reportFile) {
  fs.writeFileSync(reportFile, JSON.stringify(rows.map((r, i) => ({ id: entries[i].id, heading: r.heading }))));
}
