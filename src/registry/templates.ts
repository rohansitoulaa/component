import "server-only";
import type { TemplateMeta } from "./define-template";

export type TemplateEntry = TemplateMeta & { name: string };

const modules = import.meta.glob<{ default: TemplateMeta }>(
  "../templates/*/meta.ts",
  { eager: true },
);

/** Every folder in `src/templates` with a meta.ts, sorted by title. */
export const templates: TemplateEntry[] = Object.entries(modules)
  .map(([file, { default: meta }]) => ({
    name: file.split("/").at(-2)!,
    ...meta,
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

export function findTemplate(name: string) {
  return templates.find((template) => template.name === name);
}
