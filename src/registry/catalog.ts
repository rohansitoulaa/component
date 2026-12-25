import "server-only";
import type { Meta } from "./define";

export type Entry = Meta & { name: string };

const modules = import.meta.glob<{ default: Meta }>("../library/*/meta.ts", {
  eager: true,
});

// Only the paths are used, to notice a folder with a file missing.
const paths = Object.keys(import.meta.glob("../library/*/*.{ts,tsx}"));

function isDate(text: string) {
  const time = Date.parse(text);
  return !isNaN(time) && new Date(time).toISOString().slice(0, 10) === text;
}

function toEntry(name: string): Entry {
  const folder = `../library/${name}`;
  for (const file of ["meta.ts", `${name}.tsx`, "demo.tsx", "usage.tsx"]) {
    if (!paths.includes(`${folder}/${file}`)) {
      throw new Error(`src/library/${name}: ${file} is missing`);
    }
  }

  const meta = modules[`${folder}/meta.ts`].default;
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

/** Every folder in `src/library`, sorted by title. */
export const catalog: Entry[] = [
  ...new Set(paths.map((path) => path.split("/").at(-2)!)),
]
  .map(toEntry)
  .sort((a, b) => a.title.localeCompare(b.title));

export function findEntry(name: string) {
  return catalog.find((entry) => entry.name === name);
}
