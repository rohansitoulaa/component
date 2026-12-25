import "server-only";
import { codeToHtml } from "shiki";

export function highlight(code: string, lang: "tsx" | "jsx" | "ts" | "js") {
  return codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: "light-dark()",
  });
}
