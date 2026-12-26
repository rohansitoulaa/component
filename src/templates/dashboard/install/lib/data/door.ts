import { may } from "../may";
import { isId } from "../query";
import type { Setup } from "../setup";
import type { Api, Data } from "./api";
import { answers, readMe } from "./fields";
import type { Me, Result } from "./types";

const no = (problem: "failed" | "not-allowed" | "not-found" | "signed-out") =>
  ({ ok: false, problem }) as const;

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

/** Passes on what the types name, and an answer that isn't one has failed. */
function readAnswer<T>(
  read: (value: unknown) => unknown,
  answer?: Result<T>,
): Result<T> {
  if (answer?.ok === true) return { ok: true, data: read(answer.data) as T };
  if (answer?.ok !== false) return no("failed");
  // Not what a database said about it, if that is in there too.
  const { problem, fields } = answer;
  return { ok: false, problem, ...(fields && { fields }) };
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
 * told who it is, and only what the types name comes back.
 *
 * `remember` keeps the answer to "who is it" for as long as one visit takes.
 */
export function createDoor(data: Data, remember = (ask: Api["getMe"]) => ask) {
  const getMe = remember(async () => {
    const me = readAnswer(readMe, await data.getMe());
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
      const answer = readAnswer(answers[name], await ask(me, ...given));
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
