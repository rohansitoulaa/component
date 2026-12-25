import type { Searchable } from "./search";

/* The list of all icons in the smallest form that can still be searched. The
   page loads it once. Drawings come later, for what is on the screen. */

export type IconVersion = {
  id: string;
  /** The library's own name for it, such as "bell-ring". */
  slug: string;
  library: string;
  style: string;
};

/** One icon, with every version of it. */
export type IconConcept = {
  name: string;
  category: string;
  /** Other words to find it by. */
  words: string[];
  /** The one to show first comes first. */
  versions: IconVersion[];
};

/** A version whose slug is the name of its icon is only a number. */
type PackedVersion = number | [source: number, slug: string];

/** What the wall loads. `unpackWall` turns it into icons. */
export type PackedWall = {
  /** An id is a prefix and a slug. */
  sources: [prefix: string, library: string, style: string][];
  categories: string[];
  icons: [
    name: string,
    category: number,
    words: string,
    versions: PackedVersion[],
  ][];
};

export function packWall(icons: readonly IconConcept[]): PackedWall {
  const sources: PackedWall["sources"] = [];
  const categories = [...new Set(icons.map(({ category }) => category))].sort();

  function toSource({ id, slug, library, style }: IconVersion) {
    if (!id.endsWith(slug)) throw new Error(`${id} doesn't end with ${slug}`);
    const prefix = id.slice(0, id.length - slug.length);
    const index = sources.findIndex(
      (source) =>
        source[0] === prefix && source[1] === library && source[2] === style,
    );
    return index === -1 ? sources.push([prefix, library, style]) - 1 : index;
  }

  return {
    icons: icons.map(({ name, category, words, versions }) => [
      name,
      categories.indexOf(category),
      words.join(" "),
      versions.map((version) =>
        version.slug === name
          ? toSource(version)
          : [toSource(version), version.slug],
      ),
    ]),
    sources,
    categories,
  };
}

export function unpackWall(wall: PackedWall): IconConcept[] {
  return wall.icons.map(([name, category, words, versions]) => ({
    name,
    category: wall.categories[category],
    words: words === "" ? [] : words.split(" "),
    versions: versions.map((version) => {
      const [source, slug] =
        typeof version === "number" ? [version, name] : version;
      const [prefix, library, style] = wall.sources[source];
      return { id: prefix + slug, slug, library, style };
    }),
  }));
}

/** For `createIconSearch`. */
export function toSearchable(icon: IconConcept): Searchable {
  const slugs = icon.versions.map(({ slug }) => slug);
  return {
    names: [...new Set([icon.name, ...slugs])],
    words: icon.words,
    category: icon.category,
  };
}

/** The most drawings one request may ask for. */
export const mostDrawings = 100;

/** Where to load drawings from. The order of the ids doesn't matter. */
export function toDrawingsUrl(dataUrl: string, ids: readonly string[]) {
  return `${dataUrl}/drawings.json?ids=${ids.toSorted().join(",")}`;
}
