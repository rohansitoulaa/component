"use client";

import { lazy, Suspense, type ComponentType } from "react";
import type { OptionValue } from "@/registry/define";

type DemoComponent = ComponentType<Record<string, OptionValue>>;

const demos: Record<string, DemoComponent> = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: DemoComponent }>("../library/*/demo.tsx"),
  ).map(([path, load]) => [path.split("/").at(-2), lazy(load)]),
);

export function Demo({
  name,
  values,
}: {
  name: string;
  values?: Record<string, OptionValue>;
}) {
  const Component = demos[name];
  if (!Component) throw new Error(`src/library/${name} has no demo.tsx`);

  return (
    <Suspense>
      <Component {...values} />
    </Suspense>
  );
}
