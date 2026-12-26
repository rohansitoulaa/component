import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  addEventListener("online", onChange);
  addEventListener("offline", onChange);
  return () => {
    removeEventListener("online", onChange);
    removeEventListener("offline", onChange);
  };
}

/**
 * Whether there is a connection, and a way to wait for one. Only what hasn't
 * been sent waits. What was sent and got no answer isn't sent again by itself,
 * because it may have arrived. `whenOnline` says no once its signal is aborted:
 * what somebody has thrown away meanwhile must not be sent any more.
 */
export function useConnection(
  /** Says it instead of the browser. */
  given?: boolean,
) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  const isOnline = given ?? inBrowser;
  const online = useRef(isOnline);
  const waiting = useRef<(() => void)[]>([]);

  useEffect(() => {
    online.current = isOnline;
    if (isOnline) {
      for (const go of waiting.current.splice(0)) go();
      return;
    }
    // Closing the page would take with it what waits.
    const ask = (event: BeforeUnloadEvent) => {
      if (waiting.current.length > 0) event.preventDefault();
    };
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [isOnline]);

  const whenOnline = useCallback(
    (signal?: AbortSignal) =>
      new Promise<boolean>((resolve) => {
        if (online.current) return resolve(true);
        const go = () => resolve(true);
        waiting.current.push(go);
        signal?.addEventListener("abort", () => {
          waiting.current = waiting.current.filter((each) => each !== go);
          resolve(false);
        });
      }),
    [],
  );
  const checkOnline = useCallback(() => online.current, []);
  return { isOnline, whenOnline, checkOnline };
}
