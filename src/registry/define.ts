/** An adjustable prop. The key it is stored under is the component's prop name. */
export type Option =
  | {
      type: "slider";
      label: string;
      min: number;
      max: number;
      step: number;
      default: number;
      unit?: string;
    }
  | { type: "switch"; label: string; default: boolean }
  | {
      type: "select";
      label: string;
      values: readonly string[];
      default: string;
    }
  /** The default is a theme token such as `var(--primary)`. */
  | { type: "color"; label: string; default: string };

export type Options = Record<string, Option>;
export type OptionValue = string | number | boolean;

export type Meta<O extends Options = Options> = {
  title: string;
  /** One sentence. Shown on the card and page, and read by agents. */
  description: string;
  category: string;
  /** Only for a category big enough to need splitting, such as Buttons. */
  subCategory?: string;
  tags: readonly string[];
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  /** Facts someone needs while wiring it up. Leave out what the props say. */
  notes?: readonly string[];
  /** Starts at 1.0.0. Raise it, and `updated`, with every change. */
  version: string;
  /** YYYY-MM-DD */
  added: string;
  /** YYYY-MM-DD */
  updated: string;
  /** Fills the Customize panel, which every component has. Colour and corner
      radius come by themselves, so list what else changes its look or motion. */
  options?: O;
  /** For a page section: it is shown alone on a page, in a frame as wide as a
      phone, a tablet or a computer. */
  preview?: "page";
  /** Only with `preview`. The frame is as tall as the section, or as a screen
      for one that sticks, scrolls or fills the screen itself. */
  height?: "content" | "screen";
  /** Only with `preview`, for one that isn't there on a computer: it opens in
      the phone's frame, and its picture is as wide as a small tablet. */
  frame?: "phone";
};

/** The names of those whose tile is their live demo. A section has a picture. */
export function getLiveNames(entries: readonly (Meta & { name: string })[]) {
  return entries.filter(({ preview }) => !preview).map(({ name }) => name);
}

/** What a component shows before anything is changed. */
export function getDefaults(options: Options = {}) {
  return Object.fromEntries(
    Object.entries(options).map(([key, option]) => [key, option.default]),
  );
}

export function defineComponent<const O extends Options>(meta: Meta<O>) {
  return meta;
}

type ValueOf<T extends Option> = T extends { type: "slider" }
  ? number
  : T extends { type: "switch" }
    ? boolean
    : T extends { type: "select"; values: readonly (infer V)[] }
      ? V
      : string;

/** The props a demo receives: one per option in its `meta.ts`. */
export type DemoProps<M> =
  M extends Meta<infer O> ? { [K in keyof O]: ValueOf<O[K]> } : never;
