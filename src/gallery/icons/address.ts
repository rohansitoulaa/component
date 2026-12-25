/* What the page shows is kept in its address, so a link opens the same. */

export const collectionPath = "/icons/collection";

/** Empty text means that nothing was chosen. */
export type Address = {
  query: string;
  category: string;
  library: string;
  style: string;
  /** The id of the version in the tray. */
  icon: string;
};

const names = {
  query: "q",
  category: "category",
  library: "library",
  style: "style",
  icon: "icon",
} satisfies Record<keyof Address, string>;
const keys = Object.keys(names) as (keyof Address)[];

const longestValue = 200;

export function readAddress(params: Pick<URLSearchParams, "get">): Address {
  const read = (key: keyof Address) =>
    (params.get(names[key]) ?? "").trim().slice(0, longestValue);
  return {
    query: read("query"),
    category: read("category"),
    library: read("library"),
    style: read("style"),
    icon: read("icon"),
  };
}

/** The address after a change. What the page doesn't know stays in it. */
export function toHref(search: string, changes: Partial<Address>) {
  const params = new URLSearchParams(search);
  for (const key of keys) {
    const value = changes[key];
    if (value !== undefined) params.set(names[key], value);
    if (!params.get(names[key])?.trim()) params.delete(names[key]);
  }
  const text = params.toString();
  return text ? `${collectionPath}?${text}` : collectionPath;
}

/** The same for two addresses that list the same icons. */
export function toListKey({ query, category, library, style }: Address) {
  return JSON.stringify([query, category, library, style]);
}
