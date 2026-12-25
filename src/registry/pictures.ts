import list from "./pictures.json";

export type FrameSize = "phone" | "tablet" | "desktop";
export type Heights = Record<"fine" | "coarse", Record<FrameSize, number>>;

type Picture = {
  /** Files in `public/previews/`, 1200 wide. */
  light: string;
  dark: string;
  height: number;
  /** How tall the section is in each frame, at most a screen for one
      that fills it. */
  heights?: Heights;
};

/** Made by `npm run previews`. A new section isn't in it yet. */
export const pictures: Partial<Record<string, Picture>> = list;

/** The first business of a template has the template's own name. The same rule
    is in scripts/previews.mjs. */
export function getPictureName(template: string, demo: string, first: string) {
  return demo === first ? template : `${template}-${demo}`;
}
