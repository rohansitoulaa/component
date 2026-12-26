"use server";

import { unstable_rethrow } from "next/navigation";
import { readAnswer } from "./data/door";
import { login } from "./data/own";
import type { Result } from "./data/types";
import { logFailure } from "./log";
import { setup } from "./setup";
import { isEmail } from "./words";

/* The two things that somebody can do without being signed in, or to stop being
   it. Without a login service they do nothing, and never look as if they did. */

const refused = { ok: false, problem: "not-allowed" } as const;

const failed = { ok: false, problem: "failed" } as const;

const sent = { ok: true, data: undefined } as const;

/** Never says whether the address is known. */
export async function sendLink(email: unknown): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  if (typeof email !== "string" || !isEmail(email.trim()))
    return { ok: false, problem: "invalid" };
  try {
    const result = readAnswer(
      () => undefined,
      await login.sendLink(email.trim()),
    );
    // Any other answer would say that nobody has this address.
    if (result.ok || result.problem !== "failed") return sent;
    logFailure("sendLink");
  } catch (error) {
    // Some login services lead on by throwing.
    unstable_rethrow(error);
    logFailure("sendLink", error);
  }
  return failed;
}

export async function signOut(): Promise<Result<void>> {
  if (setup.signIn !== "own") return refused;
  try {
    const result = readAnswer(() => undefined, await login.signOut());
    if (result.ok || result.problem !== "failed") return result;
    logFailure("signOut");
  } catch (error) {
    unstable_rethrow(error);
    logFailure("signOut", error);
  }
  return failed;
}
