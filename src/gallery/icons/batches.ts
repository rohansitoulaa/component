/* Loads what is on the screen, many at a time. What has left the screen before
   its turn is never asked for. */

type Load<T> = (
  ids: readonly string[],
  signal: AbortSignal,
) => Promise<Record<string, T>>;

/** A value, that it couldn't be loaded, or nothing yet. */
export type Loaded<T> = { value: T } | "failed" | undefined;

export function createBatches<T>(load: Load<T>, most: number, delay = 40) {
  const known = new Map<string, Loaded<T>>();
  const listeners = new Map<string, Set<() => void>>();
  const requests = new Set<{ ids: string[]; controller: AbortController }>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const isWanted = (id: string) => listeners.has(id);

  function set(id: string, loaded: Loaded<T>) {
    known.set(id, loaded);
    listeners.get(id)?.forEach((tell) => tell());
  }

  async function request(ids: string[]) {
    const entry = { ids, controller: new AbortController() };
    requests.add(entry);
    try {
      const found = await load(ids, entry.controller.signal);
      for (const id of ids) {
        // Never goes back from a drawing to an error.
        if (id in found) set(id, { value: found[id] });
        else if (!known.get(id)) set(id, "failed");
      }
    } catch {
      if (entry.controller.signal.aborted) return;
      for (const id of ids) if (!known.get(id)) set(id, "failed");
    } finally {
      requests.delete(entry);
    }
  }

  function run() {
    timer = undefined;
    for (const entry of requests) {
      if (entry.ids.some(isWanted)) continue;
      requests.delete(entry);
      entry.controller.abort();
    }
    const asked = new Set([...requests].flatMap(({ ids }) => ids));
    const ids = [...listeners.keys()].filter(
      (id) => !known.get(id) && !asked.has(id),
    );
    for (let start = 0; start < ids.length; start += most) {
      void request(ids.slice(start, start + most));
    }
  }

  function schedule() {
    timer ??= setTimeout(run, delay);
  }

  return {
    get: (id: string) => known.get(id),
    /** Asks for it for as long as someone listens. */
    subscribe(id: string, tell: () => void) {
      const tells = listeners.get(id) ?? new Set();
      listeners.set(id, tells.add(tell));
      if (!known.get(id)) schedule();
      return () => {
        tells.delete(tell);
        if (tells.size > 0) return;
        listeners.delete(id);
        if (requests.size > 0) schedule();
      };
    },
    /** Tries everything again that failed. */
    retry() {
      for (const [id, loaded] of known) {
        if (loaded === "failed") set(id, undefined);
      }
      schedule();
    },
  };
}
