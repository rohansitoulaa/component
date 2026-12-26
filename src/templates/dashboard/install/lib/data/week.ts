import { addDays, getLocalTime, getNight } from "../dates";
import { isFinished } from "../statuses";
import type { Note, Week } from "./types";

/** The kind whose return is worth a line. Without kinds, all of them. */
const comesBack = "broken";

type Counted = Pick<
  Note,
  | "id"
  | "by"
  | "cause"
  | "kind"
  | "readBy"
  | "status"
  | "thing"
  | "thrownAwayAt"
  | "writtenAt"
>;

/**
 * Every figure on the page of the week, counted from the notes. With many of
 * them a database counts faster, and then it has to come to the same.
 */
export function countWeek(
  notes: readonly Counted[],
  monday: string,
  {
    now,
    timeZone,
    dayStartsAt,
    nightEndsAt,
  }: {
    now: string;
    timeZone: string;
    dayStartsAt: string;
    nightEndsAt?: string;
  },
): Week {
  const local = (moment: string) => getLocalTime(timeZone, moment);
  const there = notes
    .filter(({ thrownAwayAt }) => !thrownAwayAt)
    .map((note) => ({
      note,
      night: getNight(local(note.writtenAt), dayStartsAt),
    }));
  const tonight = getNight(local(now), dayStartsAt);
  const until = addDays(monday, 6);
  const firstNight = there.reduce(
    (first, { night }) => (night < first ? night : first),
    tonight,
  );

  /** The notes of the week that begins on this day, or null when there were none yet. */
  const getWritten = (from: string) =>
    addDays(from, 6) < firstNight
      ? null
      : there.filter(({ night }) => night >= from && night <= addDays(from, 6));
  const week = getWritten(monday);
  const before = getWritten(addDays(monday, -7));

  const perNight = new Map<string, number>();
  for (const { night } of there)
    perNight.set(night, (perNight.get(night) ?? 0) + 1);

  const things = new Map<string, Counted[]>();
  for (const { note, night } of there) {
    if (!note.thing || (note.kind ?? comesBack) !== comesBack || night > until)
      continue;
    things.set(note.thing, [...(things.get(note.thing) ?? []), note]);
  }

  return {
    period: { from: monday, until },
    isRunning: tonight <= until,
    hasBefore: firstNight < monday,
    nightEndsAt,
    left: week && week.length,
    leftBefore: before && before.length,
    readInTime:
      week &&
      week.filter(({ note, night }) =>
        note.readBy.some(
          ({ person, at }) =>
            person !== note.by &&
            local(at) < `${addDays(night, 1)}T${nightEndsAt ?? "24:00"}`,
        ),
      ).length,
    still:
      week &&
      there.filter(
        ({ note, night }) =>
          night <= until &&
          (note.kind ?? comesBack) === comesBack &&
          !isFinished(note),
      ).length,
    nights:
      there.length === 0
        ? []
        : Array.from({ length: 14 }, (_, index) => addDays(monday, index - 7))
            // Those to come aren't empty nights.
            .filter((night) => night <= tonight)
            .map((night) => ({
              night,
              count: night < firstNight ? null : (perNight.get(night) ?? 0),
            })),
    comesBack: [...things]
      .filter(([, notes]) => notes.length > 1)
      .map(([thing, notes]) => {
        const inOrder = notes.toSorted(
          (a, b) => Date.parse(a.writtenAt) - Date.parse(b.writtenAt),
        );
        const last = inOrder[inOrder.length - 1];
        return {
          thing,
          times: notes.length,
          since: inOrder[0].writtenAt,
          last: { id: last.id, writtenAt: last.writtenAt },
          causes: inOrder.flatMap(({ cause }) => cause ?? []),
        };
      })
      .sort(
        (a, b) =>
          b.times - a.times ||
          Date.parse(b.last.writtenAt) - Date.parse(a.last.writtenAt),
      ),
  };
}
