import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Drawing } from "./drawing";
import { createIconSearch } from "./search";
import { packWall, type IconConcept, type PackedWall } from "./wall";

/* Everything here is read from disk the first time it is asked for and kept.
   Importing the data instead would put all of it in a bundle. */

/** What is known about an icon besides its drawing. */
export type IconEntry = {
  id: string;
  slug: string;
  name: string;
  library: string;
  style: string;
  category: string;
  /** The same for every version of an icon, across libraries. */
  concept: string;
  keywords: string[];
  /** What moves, in words. */
  motion: string;
  /** Where the library shows this icon. */
  source: string;
};

function once<T>(load: () => T) {
  let value: { loaded: T } | undefined;
  return () => (value ??= { loaded: load() }).loaded;
}

function readLines(name: string) {
  const file = path.join(process.cwd(), "src", "icons", "data", name);
  return readFileSync(file, "utf8").trimEnd().split(/\r?\n/);
}

/** Every icon that can be served, the preferred library first. */
export const getIcons = once(() =>
  readLines("index.jsonl").map((line) => JSON.parse(line) as IconEntry),
);

const getById = once(
  () => new Map(getIcons().map((entry) => [entry.id, entry])),
);

export function findIcon(id: string) {
  return getById().get(id);
}

/** The drawings of each library as text. Only what is asked for is parsed. */
const drawings = new Map<string, Map<string, string>>();

/** The drawing as JSON, or nothing when there is no such icon. */
export function getDrawingText(id: string) {
  const library = findIcon(id)?.library;
  if (!library) return undefined;
  let lines = drawings.get(library);
  if (!lines) {
    lines = new Map(
      readLines(`${library}.jsonl`).map((line) => [
        line.slice('{"id":"'.length, line.indexOf('",')),
        line,
      ]),
    );
    drawings.set(library, lines);
  }
  return lines.get(id);
}

export function getDrawing(id: string) {
  const text = getDrawingText(id);
  return text ? (JSON.parse(text) as Drawing) : undefined;
}

/** Finds icons for agents, one result for each version. */
export const searchIcons = once(() =>
  createIconSearch(getIcons(), ({ slug, concept, keywords, category }) => ({
    names: [slug],
    words: [concept, ...keywords],
    category,
  })),
);

/** One entry for each icon, with its versions, sorted by name. */
const getConcepts = once(() => {
  const groups = Map.groupBy(getIcons(), ({ concept }) => concept);
  return [...groups]
    .map(([name, entries]): IconConcept => {
      const names = new Set(
        [name, ...entries.map(({ slug }) => slug)].flatMap((text) =>
          text.split("-"),
        ),
      );
      const words = new Set(
        entries
          .flatMap(({ keywords }) => keywords)
          .flatMap((text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? []),
      );
      return {
        name,
        category: entries[0].category,
        words: [...words].filter((word) => !names.has(word)),
        versions: entries.map(({ id, slug, library, style }) => ({
          id,
          slug,
          library,
          style,
        })),
      };
    })
    .sort((a, b) => (a.name < b.name ? -1 : 1));
});

const getWall = once(() => packWall(getConcepts()));

/** What /index.json serves. */
export const getWallText = once(() => JSON.stringify(getWall()));

/** Changes when any drawing, any name or the form of the list changes. */
export const getDataVersion = once(() =>
  createHash("sha256")
    .update(readLines("version.json")[0])
    .update(getWallText())
    .digest("hex")
    .slice(0, 12),
);

/** Where the page loads its data from. It may be cached for good. */
export function getDataUrl() {
  return `/r/icons/data/${getDataVersion()}`;
}

/** The categories with how many icons each has, by name. */
export const getCategoryCounts = once(() =>
  [...Map.groupBy(getConcepts(), ({ category }) => category)]
    .map(([name, icons]) => ({ name, count: icons.length }))
    .sort((a, b) => (a.name < b.name ? -1 : 1)),
);

/** The list for one category only, for the first render on the server. */
export function getWallOf(category: string): PackedWall {
  return packWall(getConcepts().filter((icon) => icon.category === category));
}
