import { refuse } from "./refuse";

/* For data behind an HTTP API. lib/data/own.ts has an example. Without one,
   delete this file. */

type Question = { method?: "GET" };
type Change = { method: "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

type Ask = {
  <T>(path: string, sent?: Question): Promise<T>;
  /**
   * It got through, whatever came back. Not every API answers a change with the
   * row, so this can be undefined. If you need the row, such as for the id of a
   * new one, say `if (!row) refuse("unsure")`: it is there, and only its id is
   * missing.
   */
  <T = unknown>(path: string, sent: Change): Promise<T | undefined>;
};

/** Under the address of the API, or nothing. The token goes nowhere else. */
function findAddress(url: string, path: string) {
  const base = new URL(url.endsWith("/") ? url : `${url}/`);
  // An API can give a whole address too, such as for the next page.
  const isWhole = /^https?:/i.test(path);
  const found = new URL(isWhole ? path : `.${path.replace(/^\/*/, "/")}`, base);
  const isUnder =
    found.origin === base.origin && found.pathname.startsWith(base.pathname);
  return isUnder ? found : undefined;
}

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/**
 * Asks an API and gives back what it sent. What goes wrong is thrown in a way
 * that the door understands: 404 is "not-found". A change is "unsure" when no
 * answer came, and when only something in between answered, such as 502 or 504:
 * it may have arrived. Any yes means that it was saved.
 *
 * The address and the token come from the environment, under names that don't
 * begin with NEXT_PUBLIC_: those are written into the pages.
 */
export function createAsk({
  url,
  token,
  patience = 10_000,
}: {
  /** With the path that all of it is under, such as "https://…/v1". */
  url?: string;
  token?: string;
  /** How long it waits, in milliseconds. */
  patience?: number;
}): Ask {
  return async function ask(
    path: string,
    sent: Question | Change = {},
  ): Promise<never> {
    const { method = "GET", body } = sent as Partial<Change>;
    if (!url || !token) return refuse("failed", "without an address or token");
    const address = findAddress(url, path);
    if (!address) return refuse("failed", "outside the address of the API");
    const isChange = method !== "GET";
    const unlessSaved = isChange ? "unsure" : "failed";
    let answer: Response;
    try {
      answer = await fetch(address, {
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
    } catch (error) {
      const { code } = ((error as Error).cause ?? {}) as { code?: unknown };
      // Nobody was there to get it. After anything else it may have arrived.
      return refuse(
        code === "ECONNREFUSED" ? "failed" : unlessSaved,
        "without an answer",
      );
    }
    if (answer.ok) {
      const said = parse(await answer.text().catch(() => ""));
      if (said === undefined && !isChange && answer.status !== 204)
        return refuse("failed", "without JSON");
      return said as never;
    }
    const { status } = answer;
    if (status === 404) return refuse("not-found", "404");
    const isInBetween = status >= 500 || status === 408;
    return refuse(isInBetween ? unlessSaved : "failed", String(status));
  };
}

/** Reads all pages, or says nothing if the list changed on the way. */
async function readPages<T>(
  askPage: (page: number) => Promise<{ items: T[]; total: number }>,
  getId: (row: T) => unknown,
  maxPages: number,
) {
  const first = await askPage(1);
  const { total } = first;
  const count = Math.max(Math.ceil(total / first.items.length), 1);
  // Then the API has to look for the rows itself.
  if (first.items.length < total && !(count <= maxPages))
    return refuse("failed", "too many pages");
  const others = await Promise.all(
    Array.from({ length: total > 0 ? count - 1 : 0 }, (_, index) =>
      askPage(index + 2),
    ),
  );
  const pages = [first, ...others];
  const rows = new Map(
    pages.flatMap(({ items }) => items.map((row) => [getId(row), row])),
  );
  if (rows.has(undefined)) return refuse("failed", "rows without an id");
  const isSame = pages.every((page) => page.total === total);
  return isSame && rows.size >= total ? [...rows.values()] : undefined;
}

/**
 * Every row of a list that comes page by page, each one once. An API may send
 * fewer rows than it was asked for and not say so. This goes by what really
 * came. If somebody adds a row while it reads, it begins again, once, and then
 * fails rather than leave some out: a list and its numbers would be wrong.
 */
export async function askAll<T extends object>(
  askPage: (page: number) => Promise<{ items: T[]; total: number }>,
  {
    maxPages = 100,
    getId = (row: T) => (row as { id?: unknown }).id,
  }: { maxPages?: number; getId?: (row: T) => unknown } = {},
): Promise<T[]> {
  const read = () => readPages(askPage, getId, maxPages);
  return (
    (await read()) ?? (await read()) ?? refuse("failed", "rows are missing")
  );
}
