export type TemplateMeta = {
  title: string;
  /** One sentence. Shown on the card and page, and read by agents. */
  description: string;
  tags: readonly string[];
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  /** Facts someone needs while making a site with it. */
  notes: readonly string[];
  /** Starts at 1.0.0. Raise it, and `updated`, with every change. */
  version: string;
  /** YYYY-MM-DD */
  added: string;
  /** YYYY-MM-DD */
  updated: string;
  /** What `preview.tsx` can show, by its path on the installed site. */
  pages: readonly { path: `/${string}`; title: string }[];
  /** The one file to change, from the root of the installed project. */
  mainFile: `lib/${string}.ts`;
  /** Its type. The page for agents shows all of it. */
  typeFile: `lib/${string}.ts`;
  /** What shadcn says once it is installed. */
  nextSteps: string;
};

export function defineTemplate(meta: TemplateMeta) {
  return meta;
}
