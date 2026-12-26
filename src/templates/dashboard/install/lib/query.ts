import { app } from "./app";
import type { NoteQuery, Role } from "./data/types";
import { addDays, getMonday } from "./dates";
import { findKind, findStatus, thrownAway } from "./statuses";

/* The address of the list. What it says is what the page shows, so a link to a
   filtered list opens the same one. */

type Search = Record<string, string | string[] | undefined>;

/** "-" is from the last to the first. The names are those of the columns in
    components/app/note-row.tsx. */
const sorts = ["-written", "written", "title", "-title"] as const;

export const isId = (text: unknown): text is string =>
  typeof text === "string" && /^[\w-]{1,64}$/.test(text);

function pick<const T extends string>(from: readonly T[], text: unknown) {
  return from.find((one) => one === text);
}

export const readKind = (text: unknown) => findKind(text)?.id;

export const readSort = (text: unknown) => pick(sorts, text) ?? "-written";

export const readRole = (text: unknown): Exclude<Role, "owner"> | undefined =>
  pick(["lead", "member"], text);

/** The Monday in the address of the week. Any other day leads to its Monday. */
export function readWeek({ week }: Search) {
  if (typeof week !== "string" || !/^2\d{3}-\d\d-\d\d$/.test(week)) return;
  const time = Date.parse(`${week}T00:00Z`);
  // There is no 31 June.
  if (Number.isNaN(time) || addDays(week, 0) !== week) return;
  return getMonday(week);
}

/** Leaves out whatever it doesn't know. */
export function readQuery(search: Search): NoteQuery {
  const get = (name: string) => {
    const value = search[name];
    return Array.isArray(value) ? value[0] : value;
  };
  const q = get("q")?.trim().slice(0, 100);
  const [by, forWhom] = [get("by"), get("for")];
  const status = get("status");
  const page = /^\d{1,6}$/.test(get("page") ?? "") ? Number(get("page")) : 1;
  return {
    q: q || undefined,
    kind: readKind(get("kind")),
    status: status === thrownAway ? status : findStatus(status)?.id,
    by: isId(by) ? by : undefined,
    for: isId(forWhom) ? forWhom : undefined,
    sort: readSort(get("sort")),
    page: Math.max(page, 1),
  };
}

/** From the address. What was searched for is only in it where it may be. */
export const readAddress = ({ q, ...search }: Search) =>
  readQuery(app.searchInAddress ? { q, ...search } : search);

/** From an action, which anybody can send anything to. */
export function readSent(sent: unknown): NoteQuery {
  if (typeof sent !== "object" || sent === null) return readQuery({});
  const words = Object.entries(sent).flatMap(([name, value]) =>
    typeof value === "string" || typeof value === "number"
      ? [[name, String(value)]]
      : [],
  );
  return readQuery(Object.fromEntries(words));
}

/** The path of one of them. */
export const getNotePath = (id: string) => `${app.listPath}/${id}`;

/** The path of the list, without what is normal anyway. */
export function getNotesPath({
  q,
  kind,
  status,
  by,
  for: forWhom,
  sort = "-written",
  page = 1,
}: Partial<NoteQuery> = {}) {
  const search = new URLSearchParams();
  if (q && app.searchInAddress) search.set("q", q);
  if (kind) search.set("kind", kind);
  if (status) search.set("status", status);
  if (by) search.set("by", by);
  if (forWhom) search.set("for", forWhom);
  if (sort !== "-written") search.set("sort", sort);
  if (page > 1) search.set("page", String(page));
  return `${app.listPath}${search.size > 0 ? `?${search}` : ""}`;
}
