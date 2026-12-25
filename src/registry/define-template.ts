export type TemplateDemo = {
  /** `?demo=` in the address of the preview. */
  name: string;
  title: string;
  /** A file in `src/themes`. */
  theme: string;
  /** The time on the clock in its picture, with the offset of its place. */
  now: string;
  /** What `preview.tsx` can show, by its path on the installed site. Pages that
      match are at the same place in every demo. */
  pages: readonly { path: `/${string}`; title: string }[];
};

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
  /**
   * Businesses to show it with. The first one is in `install/`, and its theme
   * goes along. The others show how different it can look.
   */
  demos: readonly [TemplateDemo, ...TemplateDemo[]];
  /** The one file to change, from the root of the installed project. */
  mainFile: `lib/${string}.ts`;
  /** Its type. The pages for people and agents show all of it. */
  typeFiles: readonly `lib/${string}.ts`[];
  /** What to do in the main file, and to make the form work. */
  work: { facts: string; form: string };
  /** What shadcn says once it is installed. */
  nextSteps: string;
};

/** What `preview.tsx` gets. */
export type TemplatePreviewProps = {
  /** The name of the business to show. */
  demo: string;
  path: string;
  /** Where the preview is, so its links stay in it. */
  base: string;
  /** What the address asks for, such as "?arrive=2027-06-11". */
  search: string;
  /** Stops the clock, for the pictures. */
  now?: string;
};

export function defineTemplate(meta: TemplateMeta) {
  return meta;
}
