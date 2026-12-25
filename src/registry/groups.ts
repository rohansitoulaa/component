/**
 * The order categories and groups are shown in. One that isn't listed still
 * appears, after the listed ones.
 */
const categoryOrder = ["Buttons", "Inputs", "Cards"];
const order = ["Animated", "Toggle", "Switch"];

/** The plain components, which come before the others in their group. */
const plain = ["button", "icon-button", "card"];

function rank(list: readonly string[], name: string) {
  const index = list.indexOf(name);
  return index === -1 ? list.length : index;
}

function groupBy<T, K>(items: readonly T[], getKey: (item: T) => K) {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = getKey(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups];
}

/** A category without sub-categories has one group, without a name. */
export type Group<T> = { name?: string; items: T[] };
export type Category<T> = { name: string; count: number; groups: Group<T>[] };

export function groupByCategory<
  T extends {
    name: string;
    title: string;
    category: string;
    subCategory?: string;
  },
>(entries: readonly T[]): Category<T>[] {
  return groupBy(entries, (entry) => entry.category)
    .sort(
      ([a], [b]) =>
        rank(categoryOrder, a) - rank(categoryOrder, b) || a.localeCompare(b),
    )
    .map(([name, items]) => ({
      name,
      count: items.length,
      groups: groupBy(items, (item) => item.subCategory)
        .map(([group, members]) => ({
          name: group,
          items: members.toSorted(
            (a, b) =>
              rank(plain, a.name) - rank(plain, b.name) ||
              a.title.localeCompare(b.title),
          ),
        }))
        .sort(
          ({ name: a = "" }, { name: b = "" }) =>
            rank(order, a) - rank(order, b) || a.localeCompare(b),
        ),
    }));
}
