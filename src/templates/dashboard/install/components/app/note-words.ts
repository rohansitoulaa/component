import { app } from "../../lib/app";
import type { NoteRow } from "../../lib/data/types";
import {
  addDays,
  formatDate,
  formatDay,
  getLocalTime,
  getNight,
} from "../../lib/dates";
import { capitalize, countWords, getFirstName } from "../../lib/words";

/* How a note says who, when and what. */

const toLocal = (moment: string) => getLocalTime(app.timeZone, moment);

/** "23:40" */
export const getTime = (moment: string) => toLocal(moment).slice(11);
export const getDay = (moment: string) => toLocal(moment).slice(0, 10);

/** The heading in the history. What is written at 02:15 stands under the night. */
export const getNightName = (moment: string) => {
  const local = toLocal(moment);
  return local.slice(11) < "05:00"
    ? formatDay(getNight(local, app.dayStartsAt))
    : formatDay(local.slice(0, 10));
};

/** "Sun 13 Jun, 23:40". Long ago the year says more than the time. */
export function formatWritten(moment: string, night: string) {
  const day = getDay(moment);
  return day < addDays(night, -180)
    ? `${formatDate(day, { short: true })} ${day.slice(0, 4)}`
    : `${formatDay(day, { short: true })}, ${getTime(moment)}`;
}

const isBroken = ({ kind }: NoteRow) => app.kinds[kind].done !== undefined;

/** "Broken, open". What is only good to know has no status. */
export function getKindAndStatus(note: NoteRow) {
  const { label } = app.kinds[note.kind];
  if (note.thrownAwayAt) return `${label}, thrown away`;
  return isBroken(note)
    ? `${label}, ${app.statuses[note.status].toLowerCase()}`
    : label;
}

/** "Odile, for Reyes", "Odile, for you" */
export function getPeople({ by, for: forWhom }: NoteRow, meId: string) {
  const writer = by.id === meId ? "You" : getFirstName(by.name);
  if (!forWhom) return writer;
  return `${writer}, for ${forWhom.id === meId ? "you" : getFirstName(forWhom.name)}`;
}

/** The quiet line on the page of last night. */
export function getDetail(note: NoteRow, meId: string) {
  const people = getPeople(note, meId);
  if (note.readAt && note.by.id !== meId)
    return `${people}. You read it at ${getTime(note.readAt)}.`;
  if (note.answers === 0 || !note.lastAnswerAt) return people;
  const answers = capitalize(countWords(note.answers, "answer"));
  const last = getTime(note.lastAnswerAt);
  return `${people}. ${answers}, ${note.answers === 1 ? "at" : "the last at"} ${last}.`;
}

export const getPhoneHref = (phone: string) =>
  `tel:${phone.replaceAll(/[^\d+]/g, "")}`;
