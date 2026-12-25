"use client";

import { lazy, type ComponentType } from "react";
import type { OptionValue } from "@/registry/define";

type DemoComponent = ComponentType<Record<string, OptionValue>>;

const loaders = import.meta.glob<{ default: DemoComponent }>(
  "../library/*/demo.tsx",
);
const demos: Record<string, DemoComponent> = Object.fromEntries(
  Object.entries(loaders).map(([path, load]) => [
    path.split("/").at(-2),
    lazy(load),
  ]),
);

/** Gets every demo, for a search that can show any of them. */
export function preloadDemos() {
  // One that fails is asked for again when it's shown.
  for (const load of Object.values(loaders)) load().catch(() => {});
}

/**
 * Goes before a list of demos. React stops at each one that hasn't loaded, so
 * without this they load one after another.
 */
export function LoadDemos({ names }: { names: string[] }) {
  for (const name of names) {
    loaders[`../library/${name}/demo.tsx`]?.().catch(() => {});
  }
  return null;
}

/**
 * Only the demos on a page are sent to it. None has a Suspense of its own on
 * purpose: the page would then show without it and move when it arrives. This way
 * the whole page shows at once, and a change of page or search waits until the
 * next demos have loaded.
 */
export function Demo({
  name,
  values,
}: {
  name: string;
  values?: Record<string, OptionValue>;
}) {
  const Component = demos[name];
  if (!Component) throw new Error(`src/library/${name} has no demo.tsx`);

  return <Component {...values} />;
}
