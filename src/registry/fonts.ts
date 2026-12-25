import "server-only";
import type { Font } from "./define-font";

export type FontEntry = Font & { name: string };

// Only what is written about them. The font files are in font-files.ts, which
// no other page should import.
const modules = import.meta.glob<{ default: Font }>("../fonts/*.ts", {
  eager: true,
});

/** Every file in `src/fonts`, sorted by title. */
export const fonts: FontEntry[] = Object.entries(modules)
  .map(([file, { default: font }]) => ({
    name: file.split("/").at(-1)!.slice(0, -".ts".length),
    ...font,
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

export function findFont(name: string) {
  return fonts.find((font) => font.name === name);
}
