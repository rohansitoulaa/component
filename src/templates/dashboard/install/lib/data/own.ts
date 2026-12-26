import type { Data } from "./api";
import type { Result } from "./types";

/** Stands where a function isn't written yet. The page says that it failed,
    and never shows a zero or the example instead. */
export async function notBuilt() {
  return { ok: false, problem: "failed" } as const;
}

/**
 * Your data. Replace one `notBuilt` after the other, then set `data` to "own"
 * in lib/setup.ts.
 *
 * `getMe` says who is signed in, from a session that your server has checked.
 * All the others are only called when it knows somebody, and get that person as
 * the first thing:
 *
 *     getCounts: async (me) => {
 *       const [counts] = await sql`
 *         select count(*) filter (where status = 'open') ... from notes
 *         where place_id = ${me.place.id}`;
 *       return { ok: true, data: counts };
 *     },
 *
 * Put `me.place.id` into the WHERE of every one that reads or changes rows,
 * `getWriters` too. An id from the address or from an action can be anybody's:
 * without it, one kitchen changes the notes of another. A row that belongs to
 * somebody else is "not-found". lib/data/two-places.test.ts tries all of them.
 * If you keep answers for later, keep them by person, or the next one gets them.
 *
 * With Postgres, row-level security is a second lock for the WHERE that somebody
 * forgets. The app signs in with a role that doesn't own the tables, and every
 * transaction starts with set_config('app.place', me.place.id, true).
 *
 * Only the fields that lib/data/fields.ts names get to the browser. Still ask
 * for the columns you need, never for all of them. What you throw becomes
 * `{ ok: false, problem: "failed" }`, and the log gets the name of the function
 * and the kind of error. Give every call to a database or a service a time
 * limit, ask for many rows in one question, and hand over what somebody typed as
 * a value, never inside the text of a query.
 */
export const own: Data = {
  getMe: notBuilt,
  getCounts: notBuilt,
  getToday: notBuilt,
  getNotes: notBuilt,
  getNote: notBuilt,
  getWriters: notBuilt,
  getPeople: notBuilt,
  getPerson: notBuilt,
  getWeek: notBuilt,
  getSettings: notBuilt,

  addNote: notBuilt,
  addAnswer: notBuilt,
  markRead: notBuilt,
  change: notBuilt,
  throwAway: notBuilt,
  bringBack: notBuilt,
  deleteThrownAway: notBuilt,
  saveSettings: notBuilt,
  invite: notBuilt,
};

/**
 * Your login service. It is only asked with `signIn: "own"` in lib/setup.ts.
 * Its cookie is `HttpOnly`, `Secure` and `SameSite=Lax`, and it runs out.
 */
export const login: {
  /** An address that isn't known is no error. Take the same time for it, and limit how often. */
  sendLink(email: string): Promise<Result<void>>;
  signOut(): Promise<Result<void>>;
} = { sendLink: notBuilt, signOut: notBuilt };
