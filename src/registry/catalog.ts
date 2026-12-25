import "server-only";
import type { Meta } from "./define";

export type Entry = Meta & { name: string };

// Only meta.ts. A glob of the other files, even one that never loads them, puts
// all of them in the JavaScript of every page.
const modules = import.meta.glob<{ default: Meta }>("../library/*/meta.ts", {
  eager: true,
});

function isDate(text: string) {
  const time = Date.parse(text);
  return !isNaN(time) && new Date(time).toISOString().slice(0, 10) === text;
}

function toEntry([file, { default: meta }]: [string, { default: Meta }]) {
  const name = file.split("/").at(-2)!;
  if (!/^\d+\.\d+\.\d+$/.test(meta.version)) {
    throw new Error(`${name}: version must look like 1.0.0`);
  }
  for (const date of [meta.added, meta.updated]) {
    if (!isDate(date)) {
      throw new Error(`${name}: ${date} is not a date like 2026-12-25`);
    }
  }
  return { name, ...meta };
}

/** Every folder in `src/library` with a meta.ts, sorted by title. */
export const catalog: Entry[] = Object.entries(modules)
  .map(toEntry)
  .sort((a, b) => a.title.localeCompare(b.title));

export function findEntry(name: string) {
  return catalog.find((entry) => entry.name === name);
}
