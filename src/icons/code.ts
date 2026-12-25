import "server-only";
import type { CodeFile } from "@/gallery/code-block";
import { highlight } from "@/registry/highlight";
import { findIcon, getDrawing } from "./data";
import { getStroke, hasStroke, strokeRange, type Drawing } from "./drawing";
import { generateIcon, type Language } from "./generate";
import { scaleStrokes } from "./stroke";

/** How many files are kept. Coloured ones are about 25 KB. */
const most = 500;
const kept = new Map<string, Promise<unknown>>();

/** Keeps the latest results of slow work. */
function keep<T>(key: string, make: () => Promise<T>) {
  const known = kept.get(key) as Promise<T> | undefined;
  const result = known ?? make();
  // Set again, so that what is used stays and the oldest goes.
  kept.delete(key);
  kept.set(key, result);
  if (kept.size > most) kept.delete(kept.keys().next().value as string);
  if (!known) result.catch(() => kept.delete(key));
  return result;
}

export function isStroke(width: number) {
  const { min, max, step } = strokeRange;
  return width >= min && width <= max && Number.isInteger(width / step);
}

/** What the line widths of a drawing are multiplied by. */
function getRatio(drawing: Drawing, stroke?: number) {
  return stroke && hasStroke(drawing) ? stroke / getStroke(drawing) : 1;
}

function find(id: string, language: Language) {
  const entry = findIcon(id);
  const drawing = getDrawing(id);
  if (!entry || !drawing) return undefined;
  // Without the line width, which would make nine files of each.
  const made = keep(`${id} ${language}`, () =>
    generateIcon(entry, drawing, language),
  );
  return { entry, drawing, made };
}

/** The file to copy, or nothing when there is no such icon. */
export async function getIconCode(
  id: string,
  language: Language = "ts",
  stroke?: number,
) {
  const found = find(id, language);
  if (!found) return undefined;
  const { entry, drawing } = found;
  const { own, ending, component, packages } = await found.made;
  const { code } = scaleStrokes({ code: own }, getRatio(drawing, stroke));
  return {
    entry,
    component,
    packages,
    code: `${code}\n${ending}`,
    /** The icon's own line width, or null when it has no lines. */
    stroke: hasStroke(drawing) ? getStroke(drawing) : null,
  };
}

const codeEnd = "</code></pre>";

/** The shared ending, coloured. Every file uses one, so they are always kept. */
function highlightEnding(ending: string, extension: "tsx" | "jsx") {
  return keep(`${extension} ${ending}`, async () => {
    const html = await highlight(ending, extension);
    return html.slice(html.indexOf("<code>") + "<code>".length);
  });
}

/** The same file, coloured for the site's CodeBlock. */
export async function getIconCodeFile(
  id: string,
  language: Language = "ts",
  stroke?: number,
): Promise<CodeFile | undefined> {
  const found = find(id, language);
  if (!found) return undefined;
  const { own, ending } = await found.made;
  const extension = language === "ts" ? "tsx" : "jsx";
  const [coloured, rest] = await Promise.all([
    keep(`${id} ${language} html`, () => highlight(own, extension)),
    highlightEnding(ending, extension),
  ]);
  const { code, html = "" } = scaleStrokes(
    { code: own, html: coloured },
    getRatio(found.drawing, stroke),
  );
  return {
    name: `${id}.${extension}`,
    code: `${code}\n${ending}`,
    html: `${html.slice(0, -codeEnd.length)}\n<span class="line"></span>\n${rest}`,
  };
}
