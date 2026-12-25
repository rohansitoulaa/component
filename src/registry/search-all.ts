import type { FontEntry } from "./fonts";
import { fillers, search } from "./search";

export type SearchableFont = Pick<
  FontEntry,
  "name" | "title" | "description" | "group" | "tags" | "whenToUse"
>;
type Component = Parameters<typeof search>[0][number];

/** Words that only ask for a font. */
const fontWords = new Set(
  "font fonts typeface typefaces serif serifs sans mono monospace monospaced".split(
    " ",
  ),
);
/** Words that may also ask for something else, such as a field to sign in. */
const hint = /\b(handwrit|cursive|script)/;

function toWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

/** Searched by themselves, so the components keep their ranking. */
export function searchFonts<T extends SearchableFont>(
  fonts: readonly T[],
  query: string,
): T[] {
  const entries = fonts.map((font) => ({
    name: font.name,
    title: font.title,
    description: font.description,
    category: "Fonts",
    subCategory: font.group,
    tags: font.tags,
    whenToUse: font.whenToUse,
    font,
  }));
  // A sans serif is the opposite of a serif.
  const plain = query.toLowerCase().replaceAll(/\bsans[\s-]+serif/g, "sans");
  return search(entries, plain).map(({ font }) => font);
}

/** Where the first words that ask for a font end, or -1. */
function findRequest(fonts: readonly SearchableFont[], words: string[]) {
  const ends = fonts.flatMap(({ title }) => {
    const name = toWords(title);
    const start = words.findIndex((_, index) =>
      name.every((word, offset) => words[index + offset] === word),
    );
    return start === -1 ? [] : [start + name.length - 1];
  });
  return Math.max(
    ...ends,
    words.findLastIndex((word) => fontWords.has(word)),
  );
}

/**
 * Components and fonts, and which of them to show first. Fonts only appear when
 * the words ask for one, or when nothing else matches.
 */
export function searchAll<T extends Component, F extends SearchableFont>(
  entries: readonly T[],
  fonts: readonly F[],
  query: string,
) {
  const components = search(entries, query);
  if (query.trim() === "") {
    return { components, fonts: [...fonts], fontsFirst: false };
  }
  const words = toWords(query);
  const end = findRequest(fonts, words);
  const isAsked = end !== -1;
  const shows = isAsked || hint.test(query.toLowerCase());
  if (!shows && components.length > 0) {
    return { components, fonts: [], fontsFirst: false };
  }
  // A "font size slider" is a slider. A "serif for headlines" is a font.
  const next = words[end + 1];
  const isFont =
    isAsked &&
    (!next ||
      fillers.has(next) ||
      fonts.some(({ tags }) => toWords(tags.join(" ")).includes(next)));
  return {
    components,
    fonts: searchFonts(fonts, query),
    fontsFirst: isFont || components.length === 0,
  };
}
