import { getDefaults, type Options, type OptionValue } from "./define";

/** What the gallery can change on a page at `/preview/<name>`. */
export type PreviewState = {
  /** The options that were changed, by prop name. */
  values: Record<string, OptionValue>;
  /** Theme tokens, such as `--primary` and `--radius`. */
  tokens: Record<string, string>;
  mode?: "light" | "dark";
};

/** From the gallery to the preview. It holds everything, not only the news. */
export type PreviewChange = { type: "magpie:set" } & PreviewState;

/**
 * From the preview to the gallery. "ready" comes once, when it can take
 * changes. "height" follows, and again whenever the content's height changes.
 */
export type PreviewReport =
  { type: "magpie:ready" } | { type: "magpie:height"; height: number };

const hex = "#[0-9a-f]{6}";
const color = new RegExp(
  `^(${hex}|color-mix\\(in oklab, ${hex} \\d{1,3}%, (black|white|var\\(--card\\))\\))$`,
  "i",
);
const tokenValues: Record<string, RegExp> = {
  "--radius": /^\d{1,2}(\.\d+)?px$/,
  ...Object.fromEntries(
    [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "primary",
      "primary-foreground",
      "secondary",
      "secondary-foreground",
      "destructive",
      "destructive-foreground",
      "accent",
      "accent-foreground",
    ].map((name) => [`--${name}`, color]),
  ),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** The value if the option takes it. An address only has text. */
function readValue(option: Options[string], value: unknown) {
  if (option.type === "switch") {
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    return undefined;
  }
  if (option.type === "slider") {
    if (typeof value !== "number" && typeof value !== "string") return;
    const number = value === "" ? NaN : Number(value);
    return number >= option.min && number <= option.max ? number : undefined;
  }
  if (typeof value !== "string") return undefined;
  const fits =
    option.type === "select"
      ? option.values.includes(value)
      : value === option.default || color.test(value);
  return fits ? value : undefined;
}

/**
 * Keeps what the options and the theme know and drops the rest, because an
 * address can hold anything. Token values end up in a style element.
 */
function clean(
  options: Options,
  values: unknown,
  tokens: unknown,
  mode: unknown,
): PreviewState {
  const state: PreviewState = { values: {}, tokens: {} };
  if (isRecord(values)) {
    for (const [key, option] of Object.entries(options)) {
      const value = readValue(option, values[key]);
      if (value !== undefined) state.values[key] = value;
    }
  }
  if (isRecord(tokens)) {
    for (const [name, pattern] of Object.entries(tokenValues)) {
      const value = tokens[name];
      if (typeof value === "string" && pattern.test(value)) {
        state.tokens[name] = value;
      }
    }
  }
  if (mode === "light" || mode === "dark") state.mode = mode;
  return state;
}

/** A message from the gallery, or undefined when it's something else. */
export function readChange(options: Options, data: unknown) {
  if (!isRecord(data) || data.type !== "magpie:set") return undefined;
  return clean(options, data.values, data.tokens, data.mode);
}

/** The state an address asks for. */
export function readSearch(
  options: Options,
  search: Record<string, string | string[] | undefined>,
) {
  return clean(options, search, search, search.mode);
}

/**
 * The address of a preview with these settings, for a frame or a new tab.
 * Only what differs from the defaults is in it.
 */
export function getPreviewHref(
  name: string,
  options: Options = {},
  { values, tokens, mode }: PreviewState = { values: {}, tokens: {} },
) {
  const defaults = getDefaults(options);
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== defaults[key]) search.set(key, String(value));
  }
  for (const [key, value] of Object.entries(tokens)) search.set(key, value);
  if (mode) search.set("mode", mode);
  return `/preview/${name}${search.size > 0 ? `?${search}` : ""}`;
}

/** What an address of a template's page may ask of the preview itself. */
const siteSettings = ["demo", "mode", "now", "state"];

/** The address of a template's page in the preview. */
export function getSiteHref(name: string, path: string) {
  return `/site/${name}${path === "/" ? "" : path}`;
}

/** What the site itself has after the "?", without the preview's settings. */
export function getOwnSearch(search: string) {
  const own = new URLSearchParams(search);
  for (const name of siteSettings) own.delete(name);
  return own.toString();
}

/**
 * The address a link in a template leads to. The settings of the preview go
 * along, unless the link has its own.
 */
export function keepSettings(href: string, search: string) {
  const [address, hash] = href.split("#");
  const [path, own] = address.split("?");
  const next = new URLSearchParams(own);
  const current = new URLSearchParams(search);
  for (const name of siteSettings) {
    const value = current.get(name);
    if (value !== null && !next.has(name)) next.set(name, value);
  }
  return (
    path +
    (next.size > 0 ? `?${next}` : "") +
    (hash === undefined ? "" : `#${hash}`)
  );
}

/** Where the preview of a template is. */
export type SitePlace = {
  demo: string;
  path: string;
  /** What the site itself has after the "?", such as a filter. */
  search: string;
  /** Only for a template that has states. */
  state?: string;
};

/** What a template's page and the gallery tell each other. */
export type SiteMessage =
  /** The page that shows now, on its way out of the frame. */
  | ({ type: "magpie:path" } & SitePlace)
  /** The page to go to. */
  | ({ type: "magpie:go" } & SitePlace)
  | { type: "magpie:mode"; mode: "light" | "dark" };

/** The tokens as a rule. Lists that open outside the section follow too. */
export function getTokenCss(tokens: PreviewState["tokens"]) {
  const rules = Object.entries(tokens).map(
    ([name, value]) => name + ":" + value,
  );
  return rules.length > 0 ? `:root:root{${rules.join(";")}}` : "";
}
