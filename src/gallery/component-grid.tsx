"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Entry } from "@/registry/catalog";
import { groupByCategory } from "@/registry/groups";
import { search } from "@/registry/search";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Demo } from "./demo";
import { focusRing } from "./styles";

type GridProps = { entries: Entry[]; builtOn: string };

function defaultsOf(entry: Entry) {
  return Object.fromEntries(
    Object.entries(entry.options ?? {}).map(([key, option]) => [
      key,
      option.default,
    ]),
  );
}

function Cards({ entries, builtOn }: GridProps) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))] gap-4">
      {entries.map((entry) => (
        <li
          key={entry.name}
          className="sheen-border row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-xl border border-border bg-card text-card-foreground"
        >
          <div className="flex min-h-36 min-w-0 items-center justify-center overflow-hidden rounded-t-xl p-4">
            <Demo name={entry.name} values={defaultsOf(entry)} />
          </div>
          <Link
            href={`/components/${entry.name}`}
            className={cn(
              "flex min-w-0 flex-col gap-1 rounded-b-xl border-t border-border px-4 py-3 transition-colors hover:bg-muted",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            <span className="flex items-center justify-between gap-2 text-base font-semibold">
              {entry.title}
              <Badge entry={entry} builtOn={builtOn} />
            </span>
            <span className="text-sm leading-snug text-pretty text-muted-foreground">
              {entry.description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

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
                "inline-flex min-h-9 items-center rounded-lg border border-border bg-card px-3 text-sm transition-colors hover:bg-muted",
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

/** The grid for the search in the address. */
export function SearchedGrid(props: GridProps) {
  const query = useSearchParams().get("q") ?? "";
  return <ComponentGrid {...props} query={query.trim()} />;
}

export function ComponentGrid({
  entries,
  builtOn,
  query = "",
}: GridProps & { query?: string }) {
  const matches = search(entries, query);

  return (
    <>
      <h1 className="sr-only">Components</h1>
      <p role="status" className="sr-only">
        {query && `${matches.length} found`}
      </p>
      {query ? (
        matches.length > 0 ? (
          <Cards entries={matches} builtOn={builtOn} />
        ) : (
          <NoMatches query={query} entries={entries} />
        )
      ) : (
        <div className="flex flex-col gap-20">
          {groupByCategory(entries).map((category) => (
            <section key={category.name} className="flex flex-col gap-8">
              <h2 className="text-5xl font-bold tracking-tight">
                {category.name}
              </h2>
              {category.groups.map((group) => (
                <div key={group.name ?? ""} className="flex flex-col gap-4">
                  {group.name && (
                    <h3 className="text-2xl font-semibold">{group.name}</h3>
                  )}
                  <Cards entries={group.items} builtOn={builtOn} />
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
