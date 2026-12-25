"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useState, type ReactNode } from "react";
import type { Entry } from "@/registry/catalog";
import {
  getFeatured,
  groupByCategory,
  rowSize,
  toSlug,
  type Category,
} from "@/registry/groups";
import { search } from "@/registry/search";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Demo } from "./demo";
import { focusRing } from "./styles";

/* A tile is at least 18rem wide, with 1rem between two. So a list of 37rem has
   two columns, one of 56rem three and one of 75rem four. */

/** Hides the fourth tile where it would start a row of its own. */
const fourthTile =
  "nth-4:hidden @min-[37rem]:nth-4:grid @min-[56rem]:nth-4:hidden @min-[75rem]:nth-4:grid";
/** The opposite, for what is only needed while the fourth tile is hidden. */
const withoutFourthTile =
  "@min-[37rem]:hidden @min-[56rem]:flex @min-[75rem]:hidden";

type GridProps = { entries: Entry[]; builtOn: string };

function defaultsOf(entry: Entry) {
  return Object.fromEntries(
    Object.entries(entry.options ?? {}).map(([key, option]) => [
      key,
      option.default,
    ]),
  );
}

export function Cards({
  entries,
  builtOn,
  oneRow = false,
  children,
}: GridProps & { oneRow?: boolean; children?: ReactNode }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))] gap-4">
      {entries.map((entry) => (
        <li
          key={entry.name}
          className={cn(
            "sheen-border row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-xl border border-border bg-card text-card-foreground",
            oneRow && fourthTile,
          )}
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
      {children}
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

/** A category on the home page: its heading and one row of picks. */
function CategoryRow({
  category,
  builtOn,
}: {
  category: Category<Entry>;
  builtOn: string;
}) {
  const { name, count } = category;
  const id = toSlug(name);

  return (
    <section aria-labelledby={id} className="@container flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="min-w-0 text-4xl font-bold tracking-tight">
          {name}
        </h2>
        {count >= rowSize && (
          <Link
            href={`/${id}`}
            className={cn(
              "-mr-3 flex min-h-11 shrink-0 items-center rounded-lg px-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground",
              focusRing,
              count === rowSize && withoutFourthTile,
            )}
          >
            View all {count}
            <span className="sr-only"> {name.toLowerCase()}</span>
          </Link>
        )}
      </div>
      <Cards entries={getFeatured(category)} builtOn={builtOn} oneRow />
    </section>
  );
}

/** Kept apart, because only this part has to wait for the browser. */
function ReadQuery({ onRead }: { onRead: (query: string) => void }) {
  const query = (useSearchParams().get("q") ?? "").trim();
  useLayoutEffect(() => onRead(query), [query, onRead]);
  return null;
}

/** A row for each category, or everything that matches the search. */
export function HomeGrid({ entries, builtOn }: GridProps) {
  const [query, setQuery] = useState("");
  const matches = query ? search(entries, query) : [];

  return (
    <>
      <Suspense>
        <ReadQuery onRead={setQuery} />
      </Suspense>
      <h1 className="sr-only">Components</h1>
      <p role="status" className="sr-only">
        {query && `${matches.length} found`}
      </p>
      {!query ? (
        <div className="flex flex-col gap-16">
          {groupByCategory(entries).map((category) => (
            <CategoryRow
              key={category.name}
              category={category}
              builtOn={builtOn}
            />
          ))}
        </div>
      ) : matches.length > 0 ? (
        <Cards entries={matches} builtOn={builtOn} />
      ) : (
        <NoMatches query={query} entries={entries} />
      )}
    </>
  );
}
