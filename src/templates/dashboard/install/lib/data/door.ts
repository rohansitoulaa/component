import type { Setup } from "../setup";
import type { Api } from "./api";

const signedOut = async () => ({ ok: false, problem: "signed-out" }) as const;

/** Lets nobody in. */
const closed: Api = {
  getMe: signedOut,
  getCounts: signedOut,
  getToday: signedOut,
  getNotes: signedOut,
  getNote: signedOut,
  getPeople: signedOut,
  addNote: signedOut,
  addAnswer: signedOut,
  markRead: signedOut,
  change: signedOut,
  throwAway: signedOut,
  bringBack: signedOut,
};

/**
 * What the pages and the actions get to ask. Your own data without anybody who
 * checks the people is closed on a live address. There is no mix: your own data
 * never falls back to the example.
 */
export function chooseApi(
  { data, signIn }: Setup,
  isLive: boolean,
  from: { example: () => Api; own: Api },
): Api {
  if (data === "example") return from.example();
  if (signIn === "none" && isLive) return closed;
  return from.own;
}
