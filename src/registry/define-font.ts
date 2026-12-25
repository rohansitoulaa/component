/** In the order they are shown. Each is a Tailwind name in the code to copy. */
export const fontGroups = {
  Plain: "sans",
  Headlines: "heading",
  Serif: "serif",
  Handwritten: "hand",
  "Code and numbers": "mono",
} as const;

/** What the other font does: the headline, the text under it, or both. With
    both, this font has a line of its own beside them, such as a price. */
export type PairRole = "headline" | "text" | "both";

export type Font = {
  /** Its name at Google Fonts. */
  title: string;
  /** One sentence that helps to choose it. Read by agents too. */
  description: string;
  group: keyof typeof fontGroups;
  tags: readonly string[];
  /** All it has, from light to heavy. */
  weights: readonly number[];
  /** One file per weight, instead of one file with all of them. */
  separateFiles?: boolean;
  /** From and to which size, in points, its letters change with their size:
      finer in a headline, sturdier in text. */
  opticalSize?: readonly [number, number];
  /** Of its headlines and its line in the list. */
  headline: { weight: number; tracking?: string };
  /** What it says in the list. */
  line: string;
  /** A headline and the text under it, on its page and in its pairings. */
  sample: { headline: string; text: string };
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  /** Two or three, each looked at together. The names of their files. */
  pairs: readonly { font: string; as: PairRole }[];
  /** The file it is published with. */
  licence: string;
  /** YYYY-MM-DD */
  added: string;
};

export function defineFont(font: Font) {
  return font;
}

/** All in this collection have the same one. */
export const licenceName = "SIL Open Font License 1.1";
