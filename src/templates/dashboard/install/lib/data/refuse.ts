import type { Problem } from "./types";

/* What a function in lib/data/own.ts can say besides an answer. */

/** Stands where a function isn't written yet. The page says that it failed,
    and never shows a zero or the example instead. The build lists it. */
export async function notBuilt() {
  return { ok: false, problem: "failed" } as const;
}

/**
 * Stands where your data can't answer at all, such as `markRead` when nothing
 * keeps who read what. What needs it goes: its page, its line in the menu, its
 * number and its button. The build doesn't list it.
 */
export async function leftOut() {
  return { ok: false, problem: "not-found" } as const;
}

/** What `refuse` throws. The door turns it into an answer. */
export class Refusal extends Error {
  readonly problem: Problem;
  constructor(
    problem: Problem,
    /** For the log. Never what somebody typed or what a database said. */
    why: string = problem,
  ) {
    super(why);
    this.problem = problem;
    this.name = `Refusal ${why}`;
  }
}

/** Stops from anywhere inside a function: `if (!row) refuse("not-found")`. */
export function refuse(problem: Problem, why?: string): never {
  throw new Refusal(problem, why);
}
