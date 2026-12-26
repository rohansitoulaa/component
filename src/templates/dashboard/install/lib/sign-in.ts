"use server";

import { login } from "./data/own";
import type { Result } from "./data/types";
import { logFailure } from "./log";
import { setup } from "./setup";
import { isEmail } from "./words";

/* The two things that somebody can do without being signed in, or to stop being
   it. Without a login service they do nothing, and never look as if they did. */

const refused = { ok: false, problem: "not-allowed" } as const;

const sent = { ok: true, data: undefined } as const;

/** Never says whether the address is known. */
export async function sendLink(email: unknown): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  if (typeof email !== "string" || !isEmail(email.trim()))
    return { ok: false, problem: "invalid" };
  try {
    const result = await login.sendLink(email.trim());
    // Any other answer would say that nobody has this address.
    return result.ok || result.problem !== "failed" ? sent : result;
  } catch (error) {
    logFailure("sendLink", error);
    return { ok: false, problem: "failed" };
  }
}

export async function signOut(): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  try {
    return await login.signOut();
  } catch (error) {
    logFailure("signOut", error);
    return { ok: false, problem: "failed" };
  }
}
