import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Where this app has words of its own. The parts from Magpie have none. */
const folders = ["app", "components/app", "components/site", "lib"];

/**
 * Every line of the app's own files, by its place, such as "lib/app.ts:9".
 * Comments count too: whoever reads the code next believes them. Where the
 * code isn't on the disk any more, there are none.
 */
export function readLines() {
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
