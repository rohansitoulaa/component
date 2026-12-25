import { createIconSearch } from "@/icons/search";
import { getShownName, toSearchable, type IconConcept } from "@/icons/wall";
import { toSlug } from "@/registry/groups";
import type { Address } from "./address";

/* Which icons the page lists, and how many there are. The server and the
   browser use the same rules. */

export type Choice = { id: string; name: string };

/** A library that has icons here, with the styles it has here. */
export type LibraryInfo = Choice & {
  url: string;
  /** Each style with its licences, to read. */
  styles: (Choice & { licence: string })[];
};

export type Section = {
  /** The category. A search has one section without a name. */
  category?: Choice;
  count: number;
  /** Fewer than `count` until the whole list has loaded. */
  icons: IconConcept[];
};

export type View = {
  /** Every category there is, with how many of its icons match. */
  categories: (Choice & { count: number })[];
  sections: Section[];
  /** Why nothing is listed: where the same search would find something. */
  empty?: "category" | "filters" | "everywhere";
  /** Searches that do find something, when this one finds nothing anywhere. */
  suggestions?: string[];
};

/** For a search that is near to nothing. */
const starters = ["arrow", "user", "heart", "check", "settings", "bell"];

/** The styles to choose from in one library, or in all of them. */
export function getStyles(libraries: readonly LibraryInfo[], library: string) {
  const styles = libraries
    .filter(({ id }) => !library || id === library)
    .flatMap((info) => info.styles);
  return [...new Map(styles.map((style) => [style.id, style])).values()];
}

/** Keeps the versions that pass, and the icons that still have one. */
export function filterVersions(
  icons: readonly IconConcept[],
  { library, style }: Pick<Address, "library" | "style">,
): IconConcept[] {
  if (!library && !style) return [...icons];
  return icons.flatMap((icon) => {
    const versions = icon.versions.filter(
      (version) =>
        (!library || version.library === library) &&
        (!style || version.style === style),
    );
    return versions.length > 0 ? { ...icon, versions } : [];
  });
}

function countCategories(icons: readonly IconConcept[]) {
  const counts = new Map<string, number>();
  for (const { category } of icons) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return counts;
}

/** The name on the tile, which belongs to the first version. */
export function getTileName(icon: IconConcept) {
  return getShownName(icon.versions[0]);
}

/**
 * What the tiles of one list are called: the name of the first version, or the
 * icon's own name where another icon in the list is called the same.
 */
export function getLabels(icons: readonly IconConcept[]) {
  const names = icons.map(getTileName);
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return names.map((name, at) =>
    counts.get(name) === 1 ? name : icons[at].name,
  );
}

/** The latest result, for as long as the same is asked for. */
function keepLast<T>() {
  let last: { key: string; value: T } | undefined;
  return (key: string, make: () => T) => {
    if (last?.key !== key) last = { key, value: make() };
    return last.value;
  };
}

/** All icons, ready to be listed for any address. */
export function createCollection(
  icons: readonly IconConcept[],
  libraries: readonly LibraryInfo[],
) {
  const categories = [...new Set(icons.map(({ category }) => category))]
    .sort()
    .map((name) => ({ id: toSlug(name), name }));
  const byVersion = new Map(
    icons.flatMap((icon) => icon.versions.map(({ id }) => [id, icon] as const)),
  );
  const searchAll = createIconSearch(icons, toSearchable);
  const keepFiltered = keepLast<ReturnType<typeof prepare>>();
  const keepMatches = keepLast<IconConcept[]>();

  function prepare(filter: Pick<Address, "library" | "style">) {
    const passing = filterVersions(icons, filter);
    return {
      search:
        passing.length === icons.length && !filter.library && !filter.style
          ? searchAll
          : createIconSearch(passing, toSearchable),
      counts: countCategories(passing),
      sorted: passing.toSorted((a, b) =>
        getTileName(a) < getTileName(b) ? -1 : 1,
      ),
    };
  }

  function getFiltered({ library, style }: Address) {
    return keepFiltered(`${library} ${style}`, () =>
      prepare({ library, style }),
    );
  }

  /** Drops what doesn't exist, and what the other choices leave empty. */
  function settle(address: Address): Address {
    const library = libraries.some(({ id }) => id === address.library)
      ? address.library
      : "";
    const style = getStyles(libraries, library).some(
      ({ id }) => id === address.style,
    )
      ? address.style
      : "";
    const settled = { ...address, library, style };
    const name = categories.find(({ id }) => id === address.category)?.name;
    const isListed = name && getFiltered(settled).counts.has(name);
    return isListed ? settled : { ...settled, category: "" };
  }

  /** Needs an address that is settled. */
  function getView(address: Address): View {
    const { query, category } = address;
    const { search, counts, sorted } = getFiltered(address);
    const matches = keepMatches(
      JSON.stringify([query, address.library, address.style]),
      () => (query ? search(query) : sorted),
    );
    const found = query ? countCategories(matches) : counts;
    const all = categories.map((choice) => ({
      ...choice,
      count: found.get(choice.name) ?? 0,
    }));

    if (query) {
      const name = categories.find(({ id }) => id === category)?.name;
      const listed = name
        ? matches.filter((icon) => icon.category === name)
        : matches;
      if (listed.length > 0) {
        const sections = [{ count: listed.length, icons: listed }];
        return { categories: all, sections };
      }
      const isFiltered = address.library || address.style;
      const nothing = { categories: all, sections: [] };
      if (matches.length > 0) return { ...nothing, empty: "category" };
      if (isFiltered && searchAll(query).length > 0) {
        return { ...nothing, empty: "filters" };
      }
      const near = searchAll.suggest(query);
      return {
        ...nothing,
        empty: "everywhere",
        suggestions:
          near.length > 0
            ? near
            : starters.filter((word) => searchAll(word).length > 0),
      };
    }

    return {
      categories: all,
      sections: all
        .filter(({ id, count }) => count > 0 && (!category || id === category))
        .map(({ id, name, count }) => ({
          category: { id, name },
          count,
          icons: matches.filter((icon) => icon.category === name),
        })),
    };
  }

  return {
    settle,
    getView,
    /** The icon that a version belongs to, with all its versions. */
    findIcon: (id: string) => byVersion.get(id),
  };
}

export type Collection = ReturnType<typeof createCollection>;

/** Only the icons of the first sections, to send with the page. */
export function trimView(view: View, enough: number): View {
  let sent = 0;
  return {
    ...view,
    sections: view.sections.map((section) => {
      const icons = sent < enough ? section.icons : [];
      sent += icons.length;
      // A search is one long section, so that one is cut.
      return section.category
        ? { ...section, icons }
        : { ...section, icons: icons.slice(0, enough) };
    }),
  };
}

/**
 * What can be shown of another category before the whole list has loaded: its
 * heading and the space it takes.
 */
export function toWaitingView(view: View, category: string): View {
  if (view.sections.some((section) => !section.category)) {
    const chosen = view.categories.filter(
      ({ id }) => !category || id === category,
    );
    const count = chosen.reduce((sum, choice) => sum + choice.count, 0);
    return { ...view, sections: [{ count, icons: [] }] };
  }
  return {
    ...view,
    sections: view.categories
      .filter(({ id, count }) => count > 0 && (!category || id === category))
      .map(
        ({ id, name, count }) =>
          view.sections.find((section) => section.category?.id === id) ?? {
            category: { id, name },
            count,
            icons: [],
          },
      ),
  };
}
