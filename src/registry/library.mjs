import { readdirSync } from "node:fs";
import { registerHooks } from "node:module";

// The site's own imports: "@/" and no file extension.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const file = new URL(`../${specifier.slice(2)}.ts`, import.meta.url);
      return next(file.href, context);
    }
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
