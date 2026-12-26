import { app } from "./app";
import type { App, Kind, Status } from "./app-type";

/* The way a row goes, read from the lists in lib/app.ts. Nothing else in the
   app knows a status or a kind by its name. */

/** Stands beside the statuses in the filter, and isn't one. */
export const thrownAway = "thrown-away";

type Row = { kind?: string; status: string };

export const findKind = (id: unknown): Kind | undefined =>
  app.kinds.find((kind) => kind.id === id);
export const findStatus = (id: unknown): Status | undefined =>
  app.statuses.find((status) => status.id === id);

/** What is only good to know has none. */
export const hasStatus = ({ kind }: Pick<Row, "kind">) =>
  !findKind(kind)?.isOnlyToKnow;

/** In the words of its kind, if it has some of its own. */
const say = (status: Status, kind?: string): Status => ({
  ...status,
  ...findKind(kind)?.statuses?.[status.id],
});

export function getStatus({ kind, status }: Row): Status {
  // The door lets through none that isn't in the list.
  return say(findStatus(status) ?? app.statuses[0], kind);
}

const step = (row: Row, by: 1 | -1) => {
  const index = app.statuses.findIndex(({ id }) => id === row.status);
  const found = index < 0 ? undefined : app.statuses[index + by];
  return found && say(found, row.kind);
};
/** The one after it, or nothing after the last. */
export const getNext = (row: Row) => step(row, 1);
export const getBefore = (row: Row) => step(row, -1);

/** The button of a row: on to the next one, and from the last one back. */
export function getStep(row: Row) {
  const next = getNext(row);
  if (next) return { to: next.id, label: next.button ?? next.label };
  const { back } = getStatus(row);
  const before = getBefore(row);
  return back && before ? { to: before.id, label: back } : undefined;
}

export const isFinished = (row: Row) =>
  !hasStatus(row) || getStatus(row).isFinished === true;

/** Where a new one begins. What is only good to know is finished from the start. */
export const getFirst = (kind?: string) =>
  (hasStatus({ kind })
    ? app.statuses[0]
    : (app.statuses.find((status) => status.isFinished) ?? app.statuses[0])
  ).id;

/** Another kind keeps the status, unless only one of the two has any. */
export const getStatusIn = (kind: string, row: Row) =>
  hasStatus({ kind }) === hasStatus(row) ? row.status : getFirst(kind);

/** What can't work in the lists. `npm run build` prints it. */
export function findMistakes({ statuses, kinds, menu }: App) {
  const ids = [...statuses, ...kinds].map(({ id }) => id);
  const isTwice = (list: { id: string }[]) =>
    new Set(list.map(({ id }) => id)).size < list.length;
  const known = new Set(statuses.map(({ id }) => id));
  const inBar = [...menu.items, ...menu.endItems].filter((item) => item.inBar);
  return [
    inBar.length > 3 &&
      `${inBar.length} of the menu have \`inBar\`, and three fit on a phone`,
    (statuses.length < 2 || statuses.length > 8) &&
      `\`statuses\` has ${statuses.length}, and two to eight work`,
    statuses[0]?.isFinished && "the first of `statuses` is finished already",
    !statuses.some((status) => status.isFinished) &&
      "none of `statuses` has `isFinished`, so nothing is ever done",
    (isTwice(statuses) || isTwice(kinds)) && "two have the same id",
    ids.some((id) => !/^[\w-]{1,64}$/.test(id) || id === thrownAway) &&
      `an id is letters, digits and "-", and not "${thrownAway}"`,
    kinds.some((kind) =>
      Object.keys(kind.statuses ?? {}).some((id) => !known.has(id)),
    ) && "a kind has words for a status that isn't there",
  ].filter((mistake) => typeof mistake === "string");
}
