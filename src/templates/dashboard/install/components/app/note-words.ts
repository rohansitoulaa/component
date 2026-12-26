import { app } from "../../lib/app";
import {
  addDays,
  formatDate,
  formatDay,
  getLocalTime,
  getNight,
} from "../../lib/dates";

/* How a time is said. All of them are the time at the place. */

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

/** Whether a moment is in the day that began on this one. */
export const isIn = (day: string, moment: string) =>
  getNight(toLocal(moment), app.dayStartsAt) === day;

/** "Sun 13 Jun, 23:40". Long ago the year says more than the time. */
export function formatWritten(moment: string, night: string) {
  const day = getDay(moment);
  return day < addDays(night, -180)
    ? `${formatDate(day, { short: true })} ${day.slice(0, 4)}`
    : `${formatDay(day, { short: true })}, ${getTime(moment)}`;
}
