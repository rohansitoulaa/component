import type { Api } from "./api";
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
 * Each one asks for the person who is signed in and looks only at what that
 * person may see. An error becomes `{ ok: false, problem: "failed" }`.
 */
export const own: Api = {
  getMe: notBuilt,
  getCounts: notBuilt,
  getToday: notBuilt,
  getNotes: notBuilt,
  getNote: notBuilt,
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

/** Your login service. It is only asked with `signIn: "own"` in lib/setup.ts. */
export const login: {
  /** Say the same whether the address is known or not, and limit how often. */
  sendLink(email: string): Promise<Result<void>>;
  signOut(): Promise<Result<void>>;
} = { sendLink: notBuilt, signOut: notBuilt };
