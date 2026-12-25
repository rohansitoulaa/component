import { existsSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";

// The site's own imports: "@/", no file extension, JSON, and the mark of a
// file that only runs on the server.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") {
      return { url: "data:text/javascript,", shortCircuit: true };
    }
    if (specifier.startsWith("@/")) {
      const file = new URL(`../${specifier.slice(2)}.ts`, import.meta.url);
      return next(file.href, context);
    }
    if (specifier.endsWith(".json")) {
      const importAttributes = { type: "json" };
      return { ...next(specifier, context), importAttributes };
    }
    if (/^\.[\w./-]*\/[\w-]+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});

const { search } = await import("./search.ts");
const library = new URL("../library/", import.meta.url);

/** Every folder, and which of its four files are missing. */
export const folders = readdirSync(library, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => ({
    name,
    missing: [`${name}.tsx`, "meta.ts", "demo.tsx", "usage.tsx"].filter(
      (file) => !existsSync(new URL(`${name}/${file}`, library)),
    ),
  }));

/** Every component's metadata, for the tests. Like the site, it leaves out a
    folder without a meta.ts. */
export const entries = await Promise.all(
  folders
    .filter(({ missing }) => !missing.includes("meta.ts"))
    .map(async ({ name }) => {
      const file = new URL(`${name}/meta.ts`, library);
      const { default: meta } = await import(file);
      return { name, ...meta };
    }),
);

/** The names a search finds, best first. */
export const find = (query) => search(entries, query).map(({ name }) => name);

/** The names of everything in a category. */
export const namesIn = (category) =>
  entries.filter((entry) => entry.category === category).map((e) => e.name);
