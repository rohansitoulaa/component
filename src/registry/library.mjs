import { readdirSync } from "node:fs";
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
    if (/^\.\/[\w-]+$/.test(specifier)) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});

const { search } = await import("./search.ts");
const library = new URL("../library/", import.meta.url);

/** Every component's metadata, for the tests. */
export const entries = await Promise.all(
  readdirSync(library).map(async (name) => {
    const { default: meta } = await import(new URL(`${name}/meta.ts`, library));
    return { name, ...meta };
  }),
);

/** The names a search finds, best first. */
export const find = (query) => search(entries, query).map(({ name }) => name);

/** The names of everything in a category. */
export const namesIn = (category) =>
  entries.filter((entry) => entry.category === category).map((e) => e.name);
