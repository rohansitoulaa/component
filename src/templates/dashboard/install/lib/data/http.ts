import { refuse } from "./refuse";

/* For data behind an HTTP API. lib/data/own.ts has an example. Without one,
   delete this file. */

type Sent = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

/**
 * Asks an API and gives back what it sent. What goes wrong is thrown in a way
 * that the door understands: 404 is "not-found", and a change that got no
 * answer is "unsure", because it may have arrived.
 *
 * The address and the token come from the environment, under names that don't
 * begin with NEXT_PUBLIC_: those are written into the pages.
 */
export function createAsk({
  url,
  token,
  patience = 10_000,
}: {
  url?: string;
  token?: string;
  /** How long it waits, in milliseconds. */
  patience?: number;
}) {
  return async function ask<T>(
    path: string,
    { method = "GET", body }: Sent = {},
  ): Promise<T> {
    if (!url || !token) return refuse("failed", "without an address or token");
    let answer: Response;
    try {
      answer = await fetch(new URL(path, url), {
        method,
        headers: {
          authorization: `Bearer ${token}`,
          ...(body !== undefined && { "content-type": "application/json" }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        // An answer that is kept could be shown to somebody else.
        cache: "no-store",
        // It would take the token along to wherever it leads.
        redirect: "error",
        signal: AbortSignal.timeout(patience),
      });
      if (answer.ok)
        return (answer.status === 204 ? undefined : await answer.json()) as T;
    } catch (error) {
      const { code } = ((error as Error).cause ?? {}) as { code?: unknown };
      // Nobody was there to get it. After anything else it may have arrived.
      const isUnsure = method !== "GET" && code !== "ECONNREFUSED";
      return refuse(isUnsure ? "unsure" : "failed", "without an answer");
    }
    return refuse(
      answer.status === 404 ? "not-found" : "failed",
      String(answer.status),
    );
  };
}

/**
 * Every row of a list that comes page by page. An API may send fewer rows than
 * it was asked for and not say so. This goes by what really came, and fails
 * rather than leave some out: a list and its numbers would be wrong.
 */
export async function askAll<T>(
  askPage: (page: number) => Promise<{ items: T[]; total: number }>,
  { maxPages = 100 } = {},
): Promise<T[]> {
  const { items: first, total } = await askPage(1);
  if (first.length >= total) return first;
  const pages = Math.ceil(total / first.length);
  // Then the API has to look for the rows itself.
  if (!(pages <= maxPages)) return refuse("failed", "too many pages");
  const others = await Promise.all(
    Array.from({ length: pages - 1 }, (_, index) => askPage(index + 2)),
  );
  const all = [first, ...others.map(({ items }) => items)].flat();
  return all.length < total ? refuse("failed", "rows are missing") : all;
}
