"use server";

import { login } from "./data/own";
import type { Result } from "./data/types";
import { setup } from "./setup";
import { isEmail } from "./words";

/* The two things that somebody can do without being signed in, or to stop being
   it. Without a login service they do nothing, and never look as if they did. */

const refused = { ok: false, problem: "not-allowed" } as const;

/** Never says whether the address is known. */
export async function sendLink(email: unknown): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  if (typeof email !== "string" || !isEmail(email.trim()))
    return { ok: false, problem: "invalid" };
  try {
    return await login.sendLink(email.trim());
  } catch {
    // Not what was sent, and not the message: both can hold the address.
    console.error("sendLink: failed");
    return { ok: false, problem: "failed" };
  }
}

export async function signOut(): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  try {
    return await login.signOut();
  } catch {
    console.error("signOut: failed");
    return { ok: false, problem: "failed" };
  }
}
