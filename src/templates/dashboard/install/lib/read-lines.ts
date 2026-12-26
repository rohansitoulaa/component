import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Where this app has words of its own. The parts from Magpie have none. */
const own = ["app", "components/app", "components/site", "lib"];
const parts = ["components/ui", "components/sections"];

/**
 * Every line of the app's own files, by its place, such as "lib/app.ts:9".
 * Comments count too: whoever reads the code next believes them. Where the
 * code isn't on the disk any more, there are none.
 */
export function readLines(folders = own) {
  const lines: Record<string, string> = {};
  for (const folder of folders.flatMap((name) => [name, `src/${name}`])) {
    const place = path.join(/* turbopackIgnore: true */ process.cwd(), folder);
    let files;
    try {
      files = readdirSync(place, { recursive: true, withFileTypes: true });
    } catch {
      continue;
    }
    for (const file of files) {
      if (!file.isFile() || !/\.(tsx?|mdx?|txt)$/.test(file.name)) continue;
      const full = path.join(file.parentPath, file.name);
      const inside = path.relative(place, full).replaceAll("\\", "/");
      const name = `${folder}/${inside}`;
      readFileSync(/* turbopackIgnore: true */ full, "utf8")
        .split("\n")
        .forEach((text, index) => {
          lines[`${name}:${index + 1}`] = text;
        });
    }
  }
  return lines;
}

/**
 * The files under components/ that no page leads to any more, such as what only
 * a deleted page has used. A name is enough to find what a file takes in: two
 * files with the same name count as used together.
 */
export function findUnused(lines = readLines([...own, ...parts])) {
  const taken = new Map<string, Set<string>>();
  for (const [place, text] of Object.entries(lines)) {
    const file = place.slice(0, place.lastIndexOf(":"));
    const names = taken.get(file) ?? new Set();
    taken.set(file, names);
    for (const [, from] of text.matchAll(/(?:from |import\(?)"([^"]+)"/g))
      names.add(getName(from));
  }
  const files = [...taken.keys()];
  const used = new Set(
    files.filter((file) => !/^(src\/)?components\//.test(file)),
  );
  for (const file of used)
    for (const name of taken.get(file) ?? [])
      for (const found of files) if (getName(found) === name) used.add(found);
  return files.filter((file) => !used.has(file));
}

const getName = (path: string) =>
  path.slice(path.lastIndexOf("/") + 1).replace(/\.tsx?$/, "");
