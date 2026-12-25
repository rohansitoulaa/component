"use client";

import { useSyncExternalStore } from "react";
import { getBadge, toDay, type Dated } from "@/registry/badge";

const noop = () => () => {};

/** Pages are built once, so the day is checked again in the browser. */
export function Badge({ entry, builtOn }: { entry: Dated; builtOn: string }) {
  const today = useSyncExternalStore(
    noop,
    () => toDay(new Date()),
    () => builtOn,
  );
  const badge = getBadge(entry, today);
  if (!badge) return null;

  return (
    <span className="shrink-0 text-xs font-semibold text-primary">{badge}</span>
  );
}
