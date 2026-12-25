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

/** WCAG's contrast between two hex colours. */
function getContrast(one, other) {
  const [light, dark] = [one, other]
    .map((hex) => {
      const [r, g, b] = [1, 3, 5].map((at) => {
        const part = parseInt(hex.slice(at, at + 2), 16) / 255;
        return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .toSorted((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test("everything that stands on yellow paper can be read, in every theme", async () => {
  for (const theme of await getThemes()) {
    const { cssVars } = await getThemeItem(theme);
    for (const [mode, vars] of Object.entries(cssVars)) {
      if (!vars.mark) continue;
      const check = (name, least) => {
        const contrast = getContrast(vars[name], vars.mark);
        assert.ok(contrast >= least, `${theme} ${mode} ${name} ${contrast}`);
      };
      for (const name of ["foreground", "muted-foreground", "primary"]) {
        check(name, 4.5);
      }
      check("destructive", 4.5);
      check("ring", 3);
      check("input", 3);
    }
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
