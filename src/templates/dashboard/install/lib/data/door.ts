import { logFailure } from "../log";
import { may } from "../may";
import { isId } from "../query";
import type { Setup } from "../setup";
import type { Api, Data } from "./api";
import { answers, readMe } from "./fields";
import { Refusal } from "./refuse";
import type { Me, Problem, Result } from "./types";

const no = (
  problem: "failed" | "not-allowed" | "not-found" | "signed-out" | "unsure",
) => ({ ok: false, problem }) as const;

/**
 * What is behind the door. Your own data without anybody who checks the people
 * is closed on a live address: there, nobody is signed in. There is no mix:
 * your own data never falls back to the example.
 */
export function chooseData(
  { data, signIn }: Setup,
  isLive: boolean,
  from: { madeUp: () => Data; own: Data },
): Data {
  if (data === "example") return from.madeUp();
  if (signIn === "none" && isLive)
    return { ...from.own, getMe: async () => no("signed-out") };
  return from.own;
}

const problems: Record<Problem, true> = {
  "not-found": true,
  "not-allowed": true,
  "signed-out": true,
  "read-only": true,
  invalid: true,
  offline: true,
  moved: true,
  unsure: true,
  failed: true,
};

/**
 * Passes on what the types name, and an answer that isn't one has failed. Of a
 * refusal only the problem is left. What a database said about it can hold the
 * row, so `fields` is only kept for what somebody typed, and only its texts.
 */
export function readAnswer<T>(
  read: (value: unknown) => unknown,
  answer?: Result<T>,
): Result<T> {
  if (answer?.ok === true) return { ok: true, data: read(answer.data) as T };
  if (answer?.ok !== false) return no("failed");
  const { problem, fields } = answer;
  if (!Object.hasOwn(problems, problem)) return no("failed");
  if (problem !== "invalid" || !fields) return { ok: false, problem };
  const said = Object.entries(fields).filter(
    ([, text]) => typeof text === "string",
  );
  return { ok: false, problem, fields: Object.fromEntries(said) };
}

type Questions = Omit<Api, "getMe">;
type Ask = (...given: unknown[]) => Promise<Result<unknown>>;

/** One function for each question and each change, by its name. */
const forEach = (make: (name: keyof Questions) => Ask) =>
  Object.fromEntries(
    Object.keys(answers).map((name) => [name, make(name as keyof Questions)]),
  ) as unknown as Questions;

/**
 * Everything goes through here, so that no page and no function in own.ts can
 * forget it: nothing is asked for somebody who isn't known, every function is
 * told who it is, and only what the types name comes back. What is thrown stays
 * here too: Next.js would print it with the row and the values of the query.
 */
export function createDoor(
  data: Data,
  {
    remember = (ask) => ask,
    rethrow = () => {},
  }: {
    /** Keeps the answer to "who is it" for as long as one visit takes. */
    remember?: (ask: Api["getMe"]) => Api["getMe"];
    /** Throws on what Next.js throws itself, such as a redirect. */
    rethrow?: (error: unknown) => void;
  } = {},
) {
  async function getAnswer<T>(
    name: string,
    read: (value: unknown) => unknown,
    ask: () => Promise<Result<T>>,
  ): Promise<Result<T>> {
    let error: unknown;
    try {
      const answer = readAnswer(read, await ask());
      if (answer.ok || answer.problem !== "failed") return answer;
    } catch (thrown) {
      rethrow(thrown);
      error = thrown;
    }
    const problem = error instanceof Refusal ? error.problem : "failed";
    // The others are no fault: somebody asked for what isn't there.
    if (problem === "failed" || problem === "unsure") logFailure(name, error);
    return { ok: false, problem };
  }

  const getMe = remember(async () => {
    const me = await getAnswer("getMe", readMe, () => data.getMe());
    return me.ok && !me.data?.id ? no("signed-out") : me;
  });

  /** For somebody whom `getMe` has just named. */
  const as = (me: Me) =>
    forEach((name) => async (...given) => {
      // It comes out of the address, and could lead a request somewhere else.
      if ((name === "getNote" || name === "getPerson") && !isId(given[0]))
        return no("not-found");
      if (name === "getWeek" && !may(me, "see-week")) return no("not-allowed");
      const ask = data[name] as (
        me: Me,
        ...given: unknown[]
      ) => ReturnType<Ask>;
      const answer = await getAnswer(name, answers[name], () =>
        ask(me, ...given),
      );
      // It was saved, and only the row that was made is missing.
      if ((name === "addNote" || name === "addAnswer") && answer.ok) {
        const { id } = (answer.data ?? {}) as { id?: unknown };
        if (id === undefined) {
          logFailure(name, new Refusal("unsure", "without an id"));
          return no("unsure");
        }
      }
      if (name === "getSettings" && answer.ok && !may(me, "change-place"))
        delete (answer.data as { place?: unknown }).place;
      return answer;
    });

  const questions = forEach((name) => async (...given) => {
    const me = await getMe();
    return me.ok ? (as(me.data)[name] as Ask)(...given) : me;
  });

  return { api: { ...questions, getMe } satisfies Api, as };
}
