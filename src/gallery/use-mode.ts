import { useSyncExternalStore } from "react";
import { defaultMode, type Mode } from "./mode";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

/** Light or dark, as the page is now. */
export function useMode() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.mode as Mode,
    () => defaultMode,
  );
}
