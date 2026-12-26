import type { Data } from "./api";
import { notBuilt } from "./refuse";
import type { Result } from "./types";

/**
 * Your data. Replace one `notBuilt` after the other, then set `data` to "own"
 * in lib/setup.ts. What your data can't answer at all is `leftOut`, from
 * lib/data/refuse.ts: its page, its number and its button go by themselves.
 *
 * `getMe` says who is signed in, from a session that your server has checked.
 * Until there is one, `tryAs` in lib/data/try-out.ts says who you want to be.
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
 * An HTTP API is asked with `createAsk` from lib/data/http.ts. Many of them take
 * the token of the app and don't look at who is asking. Then every function
 * loads the row and looks at its place, before it reads or changes anything:
 *
 *     const ask = createAsk({ url: process.env.API_URL, token: process.env.API_TOKEN });
 *
 *     async function getRow(me: Me, id: string) {
 *       const row = await ask<Order>(`/orders/${encodeURIComponent(id)}`);
 *       if (String(row.shop_id) !== me.place.id) refuse("not-found");
 *       return row;
 *     }
 *
 *     change: async (me, id, { status, from }) => {
 *       const row = await getRow(me, id);
 *       if (status && row.stage !== status) {
 *         if (row.stage !== from.status) refuse("moved");
 *         await ask(`/orders/${encodeURIComponent(id)}`, { method: "PATCH", body: { stage: status } });
 *       }
 *       return { ok: true, data: undefined };
 *     },
 *
 * A change that was answered with yes is saved, even when nothing came back. An
 * answer without the row you need is `refuse("unsure")` and never "failed". A
 * column that is null counts as missing, so hand it over as it is.
 *
 * For a list that comes page by page there is `askAll`. `refuse` stops from
 * anywhere inside a function, and the door makes an answer of it.
 *
 * Put `me.place.id` into the WHERE of every one that reads or changes rows,
 * `getWriters` too. An id from the address or from an action can be anybody's:
 * without it, one place changes the rows of another. A row that belongs to
 * somebody else is "not-found". lib/data/two-places.test.ts tries all of them.
 * If you keep answers for later, keep them by person, or the next one gets them.
 *
 * With Postgres, row-level security is a second lock for the WHERE that somebody
 * forgets. The app signs in with a role that doesn't own the tables, and every
 * transaction starts with set_config('app.place', me.place.id, true).
 *
 * Only the fields that lib/data/fields.ts names get to the browser. Still ask
 * for the columns you need, never for all of them. Whatever else you throw
 * becomes "failed", and the log gets the name of the function and the kind of
 * error. Give every call to a database or a service a time limit, ask for many
 * rows in one question, and hand over what somebody typed as a value, never
 * inside the text of a query.
 */
export const own: Data = {
  getMe: notBuilt,
  getCounts: notBuilt,
  getToday: notBuilt,
  getNotes: notBuilt,
  getNote: notBuilt,
  getFound: notBuilt,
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
