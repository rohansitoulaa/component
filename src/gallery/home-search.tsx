"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { Entry } from "@/registry/catalog";
import { searchAll } from "@/registry/search-all";
import { searchTemplates } from "@/registry/search-templates";
import { cn } from "@/lib/utils";
import { Cards } from "./cards";
import type { FontTile } from "./font-tiles";
import { focusRing } from "./styles";
import { TemplateTiles, type TemplateTile } from "./template-tiles";

/* Its styles name every font, so they stay off the home page until a search
   finds one. */
const FontTiles = lazy(() => import("./font-tiles"));

function getCommonTags(entries: Entry[]) {
  const counts = new Map<string, number>();
  for (const tag of entries.flatMap((entry) => entry.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tag]) => tag);
}

function NoMatches({ query, entries }: { query: string; entries: Entry[] }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="wrap-anywhere text-muted-foreground">
        Nothing matches “{query}”.
      </p>
      <ul className="flex flex-wrap gap-2">
        {getCommonTags(entries).map((tag) => (
          <li key={tag}>
            <Link
              href={`/?q=${encodeURIComponent(tag)}`}
              className={cn(
                "inline-flex min-h-9 pointer-coarse:min-h-11 items-center rounded-lg border border-border bg-card px-3 text-sm transition-colors hover:bg-muted",
                focusRing,
              )}
            >
              {tag}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Kept apart, because only this part has to wait for the browser. */
function ReadQuery({ onRead }: { onRead: (query: string) => void }) {
  const query = (useSearchParams().get("q") ?? "").trim();
  useLayoutEffect(() => onRead(query), [query, onRead]);
  return null;
}

/** Everything that matches the search, or `children` when there is none. */
export function HomeSearch({
  entries,
  fonts,
  templates,
  builtOn,
  children,
}: {
  entries: Entry[];
  fonts: FontTile[];
  templates: TemplateTile[];
  builtOn: string;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  // The old tiles stay, dimmed, until every new preview has loaded, so no tile
  // grows after it's shown.
  const [isLoading, startLoading] = useTransition();
  const onRead = useCallback(
    (next: string) => startLoading(() => setQuery(next)),
    [],
  );
  const matches = query ? searchAll(entries, fonts, query) : undefined;
  const sites = query ? searchTemplates(templates, query) : undefined;
  const count =
    matches && sites
      ? matches.components.length +
        matches.fonts.length +
        sites.templates.length
      : 0;

  return (
    <>
      <Suspense>
        <ReadQuery onRead={onRead} />
      </Suspense>
      <p role="status" className="sr-only">
        {query && `${count} found`}
      </p>
      <div
        className={cn(
          "transition-opacity",
          isLoading && "opacity-60 delay-150",
        )}
      >
        {!matches || !sites ? (
          children
        ) : count > 0 ? (
          <div
            className={cn(
              "flex gap-4",
              sites.templatesFirst ? "flex-col" : "flex-col-reverse",
            )}
          >
            {sites.templates.length > 0 && (
              <TemplateTiles templates={sites.templates} />
            )}
            <div
              className={cn(
                "flex gap-4",
                matches.fontsFirst ? "flex-col-reverse" : "flex-col",
              )}
            >
              {matches.components.length > 0 && (
                <Cards entries={matches.components} builtOn={builtOn} />
              )}
              {matches.fonts.length > 0 && <FontTiles fonts={matches.fonts} />}
            </div>
          </div>
        ) : (
          <NoMatches query={query} entries={entries} />
        )}
      </div>
    </>
  );
}
