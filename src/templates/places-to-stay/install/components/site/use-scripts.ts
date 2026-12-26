"use client";

import { useSyncExternalStore } from "react";

const noChange = () => () => {};

/** Whether the scripts run. In the first HTML they don't yet. */
export function useScripts() {
  return useSyncExternalStore(
    noChange,
    () => true,
    () => false,
  );
}
