export type TemplateDemo = {
  /** `?demo=` in the address of the preview. */
  name: string;
  title: string;
  /** A file in `src/themes`. */
  theme: string;
  /** The time on the clock in its picture, with the offset of its place. */
  now: string;
  /** What `preview.tsx` can show, by its path on the installed site. Pages that
      match are at the same place in every demo. The first one opens first. */
  pages: readonly { path: `/${string}`; title: string }[];
};

/** Words about a template that differ between a website and an app. */
export const templateKinds = {
  website: {
    /** The folder that the install makes. */
    folder: "client-site",
    install: "A new site, from an empty folder:",
    owner: "the client",
    parts: "Sections",
  },
  app: {
    folder: "my-app",
    install: "A new app, from an empty folder:",
    owner: "somebody",
    parts: "Parts",
  },
};

export type TemplateState = {
  /** `?state=` in the address of the preview. */
  name: string;
  title: string;
};

export type TemplateMeta = {
  /** A website unless it says otherwise. */
  kind?: keyof typeof templateKinds;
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
  /**
   * The order of work, for the page that an agent reads. `{magpie}` becomes the
   * address of this site and `{themes}` the names of its themes.
   */
  steps: readonly string[];
  /** What an agent has to ask before the first change. */
  questions?: readonly string[];
  /** What needs more than a line, after the steps. Markdown, each under a title of its own. */
  guides?: readonly { title: string; text: string }[];
  /** What the preview can show its pages in, such as loading or empty. The first one is how they normally are. */
  states?: readonly [TemplateState, ...TemplateState[]];
  /** What shadcn says once it is installed. */
  nextSteps: string;
};

/**
 * The address starts with `base`, or with "?" for the same page. Only what the
 * site itself put after the "?" is replaced, not the settings of the preview.
 */
export type Navigate = (
  href: string,
  options?: {
    /** Doesn't add a step for the Back button. */
    replace?: boolean;
    /** Whether the page starts at the top. Yes, if it isn't said. */
    scroll?: boolean;
  },
) => void;

/** What `preview.tsx` gets. */
export type TemplatePreviewProps = {
  /** The name of the business to show. */
  demo: string;
  path: string;
  /** Where the preview is, so its links stay in it. */
  base: string;
  /** What the address asks for, such as "?arrive=2027-06-11". */
  search: string;
  /** One of `states` in meta.ts, or undefined when there are none. */
  state?: string;
  /** Goes to an address without a link, such as after a filter or a save. */
  navigate: Navigate;
  /** Stops the clock, for the pictures. */
  now?: string;
};

/** The steps that every website has. */
export function getWebsiteSteps({
  mainFile,
  facts,
  form,
}: {
  mainFile: TemplateMeta["mainFile"];
  /** What to do in the main file. */
  facts: string;
  /** How to make the form work. */
  form: string;
}) {
  return [
    `\`${mainFile}\`: ${facts}`,
    "Photos: put the client's own in `public/photos` and use their paths.",
    `Look: \`look\` in \`${mainFile}\`, the fonts in \`lib/fonts.ts\` and not with a font item, the colours in \`app/globals.css\`. For other colours and corners: \`npx shadcn@latest add {magpie}/r/theme-<name>.json\` with {themes}.`,
    `The form: ${form}`,
    "`npm run build`. It lists what is still from the example. Go on until only what the client has to decide is left.",
    "If the install left `app/favicon.ico`, delete it. The site draws its own icon.",
  ];
}

export function defineTemplate(meta: TemplateMeta) {
  return meta;
}
