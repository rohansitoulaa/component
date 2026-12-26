import type { ReactNode } from "react";
import type { TableColumn } from "@/library/table/table";
import { app } from "../../lib/app";
import type { NoteRow, NoteWithHistory } from "../../lib/data/types";
import { formatDate, formatDay, getMonthName } from "../../lib/dates";
import { findKind, getStatus, hasStatus, isFinished } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { capitalize, countWords, getFirstName, inWords } from "../../lib/words";
import { formatWritten, getDay, getTime, isIn } from "./note-words";

/* All that a row shows: in the table, on a phone, on the first page and on its
   own page. A new field in lib/data/types.ts is shown from here, and from
   nowhere else. */

/** "Broken, open". What is only good to know has no status. */
export function getKindAndStatus(note: NoteRow) {
  const kind = findKind(note.kind)?.label;
  const status = note.thrownAwayAt
    ? texts.list.thrownAway
    : hasStatus(note) && getStatus(note).label;
  if (!kind) return status || "";
  return status ? `${kind}, ${status.toLowerCase()}` : kind;
}

/** "Ada, for Bram", "Ada, for you" */
export function getPeople({ by, for: forWhom }: NoteRow, meId: string) {
  const { you } = texts.frame;
  const writer = by && (by.id === meId ? you : getFirstName(by.name));
  const reader =
    forWhom && `for ${forWhom.id === meId ? you : getFirstName(forWhom.name)}`;
  return capitalize([writer, reader].filter(Boolean).join(", "));
}

/**
 * The columns after the title. One with `sortBy` also needs its `key` among the
 * sorts in lib/query.ts. `lastDay` is the day of the first row: what is much
 * older says its year.
 */
export const getColumns = (lastDay: string): TableColumn<NoteRow>[] => [
  {
    key: "kind",
    header: app.kinds.length > 0 ? texts.list.kind : texts.list.status,
    width: "9rem",
    cell: getKindAndStatus,
  },
  ...(app.who.by
    ? [
        {
          key: "by",
          header: app.who.by.label,
          width: "7rem",
          cell: ({ by }: NoteRow) => by && getFirstName(by.name),
        },
      ]
    : []),
  ...(app.who.for
    ? [
        {
          key: "for",
          header: app.who.for.label,
          width: "7rem",
          cell: ({ for: whom }: NoteRow) => whom && getFirstName(whom.name),
        },
      ]
    : []),
  {
    key: "written",
    header: "Written",
    width: "10rem",
    sortBy: ({ writtenAt }) => writtenAt,
    cell: ({ writtenAt }) => (
      <time dateTime={writtenAt}>{formatWritten(writtenAt, lastDay)}</time>
    ),
  },
];

/** What stands in front of the title in the list on a phone. */
export const getListMark = ({ writtenAt }: NoteRow) => ({
  time: formatDate(getDay(writtenAt), { short: true }),
  dateTime: writtenAt,
});
/** The line under it. */
export const getListLine = (note: NoteRow, meId: string) =>
  [getKindAndStatus(note), getPeople(note, meId)].filter(Boolean).join(". ");

/** Only a day, such as "2027-06-18". */
const isDay = (due: string) => due.length === 10;

/** "By 07:30" on the day itself, and "By 18 Jun" on any other. `day` is the one
    that the page is about. Nothing without a time, or when it is done. */
export function getDue(note: NoteRow, day?: string) {
  const { due } = note;
  if (!due || isFinished(note)) return;
  if (day && !isDay(due) && isIn(day, due)) return `By ${getTime(due)}`;
  const date = isDay(due) ? due : getDay(due);
  return `By ${formatDate(date, { short: true })}`;
}

/** What stands in front of the title on the first page. */
export function getTodayMark(note: NoteRow, day: string) {
  const due = getDue(note, day);
  return due
    ? { time: due, dateTime: note.due }
    : { time: getTime(note.writtenAt), dateTime: note.writtenAt };
}
/** The line under it. The lead shows its newest answer itself. */
export function getTodayLine(note: NoteRow, meId: string, isLead = false) {
  const { readAt, answers, lastAnswer } = note;
  const people = getPeople(note, meId);
  if (readAt && note.by?.id !== meId)
    return `${people}. You read it at ${getTime(readAt)}.`;
  const said = [people];
  if (getDue(note)) said.push(`Written at ${getTime(note.writtenAt)}`);
  if (answers && lastAnswer) {
    const count = capitalize(countWords(answers, "answer"));
    const last = `${answers === 1 ? "at" : "the last at"} ${getTime(lastAnswer.at)}`;
    said.push(isLead ? count : `${count}, ${last}`);
  }
  return said.length > 1 ? `${said.join(". ")}.` : people;
}
/** Under the text of the lead, which may be hours old: "02:15 Odile: 28°F." */
export function getFollow({ lastAnswer }: NoteRow, meId: string) {
  if (!lastAnswer) return;
  const { at, by, text } = lastAnswer;
  const { you } = texts.frame;
  const who = by && capitalize(by.id === meId ? you : getFirstName(by.name));
  return {
    time: getTime(at),
    dateTime: at,
    text: who ? `${who}: ${text}` : text,
  };
}
/** The line under what somebody has to do. A way of two is only open or done,
    and the button says that already. */
export const getYoursLine = (note: NoteRow, day: string) =>
  [
    getDue(note, day),
    (app.statuses.length > 2 || isFinished(note)) && getStatus(note).label,
    note.next,
  ]
    .filter(Boolean)
    .join(". ");
/** What isn't finished from before, beside the first page: its name and a line. */
export const getStill = ({ title, thing, next }: NoteRow) => ({
  title: thing ?? title,
  line: next,
});

/** The line under the title on its own page: "Third time since October. It was
    the door seal both times before." */
export function getStory(
  { note, before = [] }: Pick<NoteWithHistory, "note" | "before">,
  meId: string,
) {
  if (before.length === 0) {
    const when = `${formatDay(getDay(note.writtenAt))}, ${getTime(note.writtenAt)}.`;
    return [getPeople(note, meId), when].filter(Boolean).join(". ");
  }
  const times =
    "Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth".split(" ");
  const time = times[before.length - 1];
  const since = getMonthName(getDay(before[before.length - 1].writtenAt));
  const first = time
    ? `${time} time since ${since}.`
    : `It has been here ${before.length} times since ${since}.`;
  const [{ cause }] = before;
  if (!cause || before.some((other) => other.cause !== cause)) return first;
  const often =
    before.length === 1
      ? "last time"
      : before.length === 2
        ? "both times before"
        : `all ${inWords(before.length)} times before`;
  return `${first} It was ${cause} ${often}.`;
}

/** What is known about it, beside the history on its own page. */
export function getFacts(note: NoteRow): { label: string; value: ReactNode }[] {
  const day = formatDay(getDay(note.writtenAt), { short: true });
  const by = note.by ? ` by ${getFirstName(note.by.name)}` : "";
  const { due } = note;
  return [
    ...(due
      ? [
          {
            label: "Due",
            value: isDay(due)
              ? formatDay(due, { short: true })
              : `${formatDay(getDay(due), { short: true })}, ${getTime(due)}`,
          },
        ]
      : []),
    { label: "Written", value: `${day}, ${getTime(note.writtenAt)}${by}` },
  ];
}
