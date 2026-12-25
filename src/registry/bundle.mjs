import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const src = fileURLToPath(new URL("..", import.meta.url));
const endings = ["", ".tsx", ".ts", ".js", ".cjs", ".json", "/index.js"];

/** One script from a piece of TSX and everything it imports, for tests that
    render a component for real. What Node has itself stays a `require`. A stand-in
    is the code to use instead of a package that needs more than Node. */
export function bundle(code, standIns = {}) {
  const files = [path.join(src, "registry", "entry.tsx")];
  const parts = [];

  const written = new Map([[files[0], code]]);

  const find = (specifier, from) => {
    if (Object.hasOwn(standIns, specifier)) {
      const file = path.join(src, "stand-in", `${specifier}.tsx`);
      written.set(file, standIns[specifier]);
      return file;
    }
    const base = specifier.startsWith("@/")
      ? path.join(src, specifier.slice(2))
      : specifier.startsWith(".")
        ? path.resolve(path.dirname(from), specifier)
        : undefined;
    if (!base) return createRequire(from).resolve(specifier);
    const ending = endings.find(
      (end) => existsSync(base + end) && statSync(base + end).isFile(),
    );
    if (ending === undefined) throw new Error(`${specifier} in ${from}`);
    return base + ending;
  };

  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    let text = written.get(file) ?? readFileSync(file, "utf8");
    if (file.endsWith(".json")) text = `module.exports = ${text}`;
    else if (
      /\.tsx?$|\.mjs$/.test(file) ||
      /^\s*(import|export)\s/m.test(text)
    ) {
      text = ts.transpileModule(text, {
        fileName: file.replace(/\.[mc]?js$/, ".ts"),
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ESNext,
          esModuleInterop: true,
        },
      }).outputText;
    }
    parts[index] = text.replace(
      /\brequire\(\s*["']([^"']+)["']\s*\)/g,
      (whole, specifier) => {
        let found;
        try {
          found = find(specifier, file);
        } catch {
          return whole;
        }
        if (!path.isAbsolute(found)) return whole;
        if (!files.includes(found)) files.push(found);
        return `load(${files.indexOf(found)})`;
      },
    );
  }

  return `{
    const parts = [${parts.map((text) => `(module, exports, load) => {\n${text}\n}`).join(",\n")}];
    const done = [];
    const load = (index) => {
      if (!done[index]) {
        done[index] = { exports: {} };
        parts[index](done[index], done[index].exports, load);
      }
      return done[index].exports;
    };
    load(0);
  }`;
}
