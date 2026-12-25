import "server-only";
import type { CodeFile } from "@/gallery/workbench";
import { highlight } from "@/registry/highlight";
import { findIcon, getDrawing } from "./data";
import { getStroke, hasStroke, strokeRange } from "./drawing";
import { generateIcon, type Language } from "./generate";

/** How many files are kept. Each is about 10 KB. */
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

/** The file to copy, or nothing when there is no such icon. */
export async function getIconCode(
  id: string,
  language: Language = "ts",
  stroke?: number,
) {
  const entry = findIcon(id);
  const drawing = getDrawing(id);
  if (!entry || !drawing) return undefined;
  const width = hasStroke(drawing) ? stroke : undefined;
  const made = await keep(`${id} ${language} ${width}`, () =>
    generateIcon(entry, drawing, { language, stroke: width }),
  );
  return {
    entry,
    ...made,
    /** The icon's own line width, or null when it has no lines. */
    stroke: hasStroke(drawing) ? getStroke(drawing) : null,
  };
}

/** The same file, coloured for the site's CodeBlock. */
export async function getIconCodeFile(
  id: string,
  language: Language = "ts",
  stroke?: number,
): Promise<CodeFile | undefined> {
  const made = await getIconCode(id, language, stroke);
  if (!made) return undefined;
  const extension = language === "ts" ? "tsx" : "jsx";
  const html = await keep(`${id} ${language} ${stroke} html`, () =>
    highlight(made.code, extension),
  );
  return { name: `${id}.${extension}`, code: made.code, html };
}
