import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { entries, find } from "./library.mjs";

const { searchAll } = await import("./search-all.ts");
const { fontGroups, licenceName } = await import("./define-font.ts");
const { getFontCode, getFontItem, getFontMarkdown, getSize } =
  await import("./font-code.ts");

const folder = new URL("../fonts/", import.meta.url);
const fonts = await Promise.all(
  readdirSync(folder).map(async (file) => {
    const { default: font } = await import(new URL(file, folder));
    return { name: file.slice(0, -".ts".length), ...font };
  }),
);
const findFont = (name) => fonts.find((font) => font.name === name);

function findAll(query) {
  const found = searchAll(entries, fonts, query);
  return {
    components: found.components.map(({ name }) => name),
    fonts: found.fonts.map(({ name }) => name),
    fontsFirst: found.fontsFirst,
  };
}

test("words that ask for a font find it first", () => {
  for (const [query, ...names] of [
    ["handwritten font", "caveat", "itim"],
    ["cursive", "caveat"],
    ["serif for headlines", "instrument-serif", "fraunces", "playfair-display"],
    ["monospace", "geist-mono", "jetbrains-mono"],
    ["font for code", "jetbrains-mono", "geist-mono"],
    ["receipt font", "ibm-plex-mono"],
    ["typeface for a wedding", "lora"],
    ["Space Grotesk", "space-grotesk"],
    ["inter", "inter"],
  ]) {
    const found = findAll(query);
    assert.ok(found.fontsFirst, query);
    for (const name of names) assert.ok(found.fonts.includes(name), query);
  }
});

test("a sans serif is not a serif", () => {
  for (const query of ["sans serif", "sans-serif font"]) {
    const found = findAll(query).fonts;
    assert.ok(found.length > 0, query);
    for (const name of found) assert.ok(findFont(name).tags.includes("sans"));
  }
});

test("a font alone lists them all", () => {
  assert.equal(findAll("fonts").fonts.length, fonts.length);
});

test("a search for a component still finds it first", () => {
  for (const query of [
    "kinetic typography",
    "typography",
    "code input",
    "text field",
    "number",
    "signature",
    "space",
    "font size slider",
    "font picker",
    "a bold button",
    "menu",
    "poster",
  ]) {
    const found = findAll(query);
    assert.ok(!found.fontsFirst, query);
    assert.deepEqual(found.components, find(query), query);
  }
});

test("the title of a component never leads to fonts", () => {
  for (const { name, title } of entries) {
    const found = findAll(title);
    assert.ok(!found.fontsFirst, title);
    assert.deepEqual(found.components, find(title), name);
  }
});

test("npm run fonts was run after the last change to a font", () => {
  const files = readFileSync(
    new URL("../gallery/font-files.ts", import.meta.url),
    "utf8",
  );
  const fallbacks = readFileSync(
    new URL("../gallery/font-fallbacks.css", import.meta.url),
    "utf8",
  );
  for (const font of fonts) {
    const { title } = font;
    assert.ok(files.includes(`${title} Fallback`), title);
    assert.ok(fallbacks.includes(`"${title} Fallback"`), title);
    assert.match(getSize(font), /^\d+ KB/);
  }
  // All but the font of this site, which every page has anyway.
  assert.equal(files.match(/preload: false/g).length, fonts.length - 1);
  assert.doesNotMatch(files, /italic/);
});

test("every font is complete", () => {
  for (const font of fonts) {
    const { name, title } = font;
    assert.ok(font.group in fontGroups, title);
    assert.ok(font.weights.includes(font.headline.weight), title);
    assert.match(font.licence, /^https:\/\/github\.com\/google\/fonts\/.+OFL/);
    assert.ok(font.pairs.length >= 2 && font.pairs.length <= 3, title);
    for (const { font: other } of font.pairs) {
      assert.ok(findFont(other) && other !== name, `${title}: ${other}`);
    }
    const page = getFontMarkdown(font, findFont);
    assert.ok(page.includes(licenceName) && page.includes(font.licence));
    assert.doesNotMatch(page, /undefined|\u2014|italic/, title);
  }
});

test("an installed font only takes over the text it is for", () => {
  const getSelector = (name) => getFontItem(findFont(name)).font.selector;
  const headings = "h1, h2, h3, h4, h5, h6";
  assert.equal(getSelector("inter"), "html");
  assert.equal(getSelector("lora"), "html");
  assert.equal(getSelector("syne"), headings);
  assert.equal(getSelector("playfair-display"), headings);
  assert.equal(getSelector("caveat"), ".font-hand");
  assert.equal(getSelector("geist-mono"), "code, kbd, samp, pre");
});

test("the code to copy and the item to install name the same font", () => {
  for (const [name, family, weight] of [
    ["inter", "'Inter Variable', sans-serif", undefined],
    ["instrument-serif", "'Instrument Serif', serif", ["400"]],
    ["space-mono", "'Space Mono', monospace", ["400", "700"]],
  ]) {
    const { type, font } = getFontItem(findFont(name));
    assert.equal(type, "registry:font");
    assert.equal(font.family, family);
    assert.equal(font.provider, "google");
    assert.deepEqual(font.weight, weight);
    const { layout, css } = getFontCode(findFont(name));
    assert.ok(layout.includes(`import { ${font.import} } from`));
    assert.ok(css.includes(`${font.variable}: var(--font-${name});`));
    assert.equal(layout.includes("weight:"), weight !== undefined);
  }
});
