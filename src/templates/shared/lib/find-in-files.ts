import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** What the template installs and what a client's pages are written in. */
const folders = ["app", "components/site", "lib"];

/**
 * The site's own files that say one of these words, for the end of a build.
 * Comments don't count, and neither do the files that are left out. Where the
 * code isn't on the disk any more, it finds nothing.
 */
export function findInFiles(words: string[], leaveOut: string[]) {
  const found: string[] = [];
  for (const folder of folders.flatMap((name) => [name, `src/${name}`])) {
    const place = path.join(/* turbopackIgnore: true */ process.cwd(), folder);
    let files;
    try {
      files = readdirSync(place, { recursive: true, withFileTypes: true });
    } catch {
      continue;
    }
    for (const file of files) {
      // A folder can be called llms.txt.
      if (!file.isFile()) continue;
      const full = path.join(file.parentPath, file.name);
      const inside = path.relative(place, full).replaceAll("\\", "/");
      const name = `${folder}/${inside}`;
      if (!/\.(tsx?|mdx?|txt)$/.test(name)) continue;
      if (leaveOut.some((one) => name.endsWith(one))) continue;
      const text = readFileSync(/* turbopackIgnore: true */ full, "utf8")
        .replaceAll(/\/\*[^]*?\*\//g, "")
        .replaceAll(/(?<!:)\/\/.*/g, "");
      const said = words.filter((word) =>
        new RegExp(`\\b${word}\\b`, "i").test(text),
      );
      if (said.length > 0) found.push(`${name} (${said.join(", ")})`);
    }
  }
  return found;
}
