import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

const toModule = (source) => ({ format: "module", source, shortCircuit: true });

/* Loads the site's own files the way Next does: "@/", no file extensions, JSX,
   JSON, and "server-only", which is empty on a server. */
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") {
      return { url: "data:text/javascript,", shortCircuit: true };
    }
    const isOwn =
      /^(@\/|\.)/.test(specifier) && /\/src\//.test(context.parentURL);
    if (!isOwn || /\.\w+$/.test(specifier)) return next(specifier, context);
    const file = specifier.startsWith("@/")
      ? new URL(`../${specifier.slice(2)}`, import.meta.url)
      : new URL(specifier, context.parentURL);
    for (const extension of [".ts", ".tsx"]) {
      try {
        return next(file.href + extension, context);
      } catch (error) {
        if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (/\/src\/.*\.tsx$/.test(url)) {
      return toModule(toRunnable(readFileSync(new URL(url), "utf8")));
    }
    if (url.endsWith("/package.json")) {
      return toModule(`export default ${readFileSync(new URL(url), "utf8")}`);
    }
    return next(url, context);
  },
});

/** TypeScript with JSX as plain JavaScript. */
export function toRunnable(source) {
  return ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
  }).outputText;
}
