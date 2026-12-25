import { Suspense } from "react";
import { ComponentGrid, SearchedGrid } from "@/gallery/component-grid";
import { toDay } from "@/registry/badge";
import { catalog } from "@/registry/catalog";

export default function HomePage() {
  const grid = { entries: catalog, builtOn: toDay(new Date()) };

  // The search is only known in the browser. Until then the page holds
  // everything, so it also reads without JavaScript.
  return (
    <Suspense fallback={<ComponentGrid {...grid} />}>
      <SearchedGrid {...grid} />
    </Suspense>
  );
}
