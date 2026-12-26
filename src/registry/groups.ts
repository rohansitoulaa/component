/**
 * The order categories and groups are shown in. One that isn't listed still
 * appears, after the listed ones.
 */
const categoryOrder = [
  "Templates",
  "Buttons",
  "Inputs",
  "Cards",
  "Popups",
  "Navigation",
  "Data",
  "Status",
  "Sections",
  "Fonts",
  "Icons",
  "Text",
  "Transitions",
  "Effects",
];
const order = [
  "Animated",
  "Toggle",
  "Switch",
  "Header",
  "Hero",
  "Cards",
  "Photos",
  "Booking",
  "Contact",
  "Footer",
  "Ecommerce",
  "App",
  "Profile",
  "Plain",
  "Headlines",
  "Serif",
  "Handwritten",
  "Code and numbers",
];

/** The plain components, which come before the others in their group. */
const plain = ["button", "icon-button", "card"];

/**
 * What the home page shows of a category, best first: some screens have room
 * for three. A category that isn't listed shows its first ones.
 */
export const featured: Record<string, readonly string[]> = {
  Buttons: ["button", "light-glass-button", "bell-toggle", "status-switch"],
  Inputs: ["text-field", "slider", "password-field", "select"],
  Cards: ["pricing-card", "tilt-card", "profile-card", "product-card"],
  Popups: ["dialog", "menu", "toast", "drawer"],
  Navigation: ["tabs", "accordion", "pagination", "breadcrumbs"],
  Data: ["table", "bar-chart", "avatar", "badge"],
  Status: ["skeleton", "loader", "alert", "progress-bar"],
  Sections: ["hero-photo", "header-mega", "team-grid", "footer-wordmark"],
  Effects: ["liquid-blobs", "line-draw", "shape-morph", "particles"],
};

/** The most tiles a category gets on the home page. */
export const rowSize = 4;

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

/** The address of a category's page: "Buttons" is at /buttons. */
export function toSlug(category: string) {
  return category
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
}

/** The picks for the home page, filled up with the first ones if needed. */
export function getFeatured<T extends { name: string }>({
  name,
  groups,
}: Category<T>): T[] {
  const picks = featured[name] ?? [];
  return groups
    .flatMap(({ items }) => items)
    .sort((a, b) => rank(picks, a.name) - rank(picks, b.name))
    .slice(0, rowSize);
}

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
