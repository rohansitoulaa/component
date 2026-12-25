import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import "./library.mjs";

const { getPageTheme, getThemeItem, getThemes, readTheme } =
  await import("./tokens.ts");

test("every theme has the same tokens, and can be installed", async () => {
  const names = (await readTheme("default")).map(({ name }) => name);
  const themes = await getThemes();
  assert.ok(themes.includes("default") && themes.includes("brick"));
  for (const theme of themes) {
    const own = (await readTheme(theme)).map(({ name }) => name);
    assert.deepEqual(own, names, theme);
    const { type, cssVars } = await getThemeItem(theme);
    assert.equal(type, "registry:theme");
    assert.ok(cssVars.light.primary && cssVars.dark.primary);
    assert.doesNotMatch(JSON.stringify(cssVars), /light-dark/);
  }
});

test("the theme of a preview leaves the font of the page alone", async () => {
  for (const theme of await getThemes()) {
    const css = await getPageTheme(theme);
    assert.match(css, /:root:root \{/);
    assert.match(css, /--primary:/);
    assert.doesNotMatch(css, /--font:/, theme);
  }
});

test("an installed site gets its font from lib/fonts.ts, whatever the theme", () => {
  const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
  const item = read("./template-item.ts");
  assert.match(item, /body: \{ "font-family": "var\(--font-text\)" \}/);
  const install = "../templates/local-business/install";
  assert.match(read(`${install}/lib/fonts.ts`), /variable: "--font-text"/);
  assert.match(read(`${install}/app/layout.tsx`), /className=\{[^}]*fontClass/);
});
