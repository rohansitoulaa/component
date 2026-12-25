import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Replaces each light-dark(a, b) in a value with the side for one mode. */
function pick(value: string, mode: 0 | 1): string {
  const start = value.indexOf("light-dark(");
  if (start === -1) return value;

  const open = start + "light-dark(".length;
  let depth = 1;
  let comma = -1;
  let end = open;
  for (; depth > 0; end++) {
    if (end === value.length) {
      throw new Error(`light-dark() is never closed: ${value}`);
    }
    const char = value[end];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (char === "," && depth === 1) comma = end;
  }
  if (comma === -1) {
    throw new Error(`light-dark() needs two values: ${value}`);
  }
  const sides = [value.slice(open, comma), value.slice(comma + 1, end - 1)];
  return (
    value.slice(0, start) + sides[mode].trim() + pick(value.slice(end), mode)
  );
}

async function readTheme() {
  const file = path.join(process.cwd(), "src", "themes", "default.css");
  const css = await readFile(file, "utf8");
  return [...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(
    ([, name, value]) => ({ name, value }),
  );
}

const utilities =
  "bg|text|border(?:-[a-z])?|outline|fill|stroke|from|via|to|decoration|shadow|inset-shadow|ring|ring-offset|divide|placeholder|caret|accent|font";

function uses(source: string, token: string) {
  if (token === "radius") return /\brounded-(?!full|none)/.test(source);
  // `shadow-base` and `font-base` read --shadow and --font.
  if (token === "shadow" || token === "font") {
    return source.includes(`${token}-base`);
  }
  return new RegExp(
    `(?:--|(?<![\\w-])(?:${utilities})-)${token}(?![\\w-])`,
  ).test(source);
}

/**
 * The theme tokens a component reads, in the shape shadcn writes into a
 * project: values for :root and .dark, and the Tailwind names for them. Without
 * a source it is all of them, for a whole site.
 */
export async function getCssVars(source?: string) {
  const used = (await readTheme()).filter(
    ({ name }) => source === undefined || uses(source, name),
  );
  const light: Record<string, string> = {};
  const dark: Record<string, string> = {};
  const theme: Record<string, string> = {};

  for (const { name, value } of used) {
    light[name] = pick(value, 0);
    if (value.includes("light-dark(")) dark[name] = pick(value, 1);
    if (/^light-dark\(#/.test(value)) theme[`color-${name}`] = `var(--${name})`;
    if (name === "shadow" || name === "font") {
      theme[`${name}-base`] = `var(--${name})`;
    }
  }
  return { theme, light, dark };
}
