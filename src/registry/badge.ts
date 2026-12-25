export type Dated = { version: string; added: string; updated: string };

/** The day itself and the one after. */
const badgeDays = 2;

function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

export function getBadge(entry: Dated, today: string) {
  if (daysBetween(entry.added, today) < badgeDays) return "New";
  if (entry.version === "1.0.0") return null;
  return daysBetween(entry.updated, today) < badgeDays ? "Updated" : null;
}

/** The date where this runs, as YYYY-MM-DD. */
export function toDay(date: Date) {
  return date.toLocaleDateString("sv-SE");
}
