"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { focusRing, inputClass } from "../styles";
import { toHref, type Address } from "./address";
import { getStyles, type LibraryInfo, type View } from "./view";

type Change = (changes: Partial<Address>) => void;

function Choose({
  label,
  all,
  value,
  choices,
  onChange,
}: {
  label: string;
  /** What it says when nothing is chosen. */
  all: string;
  value: string;
  choices: readonly { id: string; name: string; count?: number }[];
  onChange: (value: string) => void;
}) {
  const name = label.toLowerCase();
  return (
    <div className="relative min-w-0">
      <select
        id={`choose-${name}`}
        name={name}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          inputClass,
          "h-11 w-full cursor-pointer appearance-none pr-9 text-ellipsis xl:h-10 pointer-coarse:h-11",
        )}
      >
        <option value="">{all}</option>
        {choices.map(({ id, name, count }) => (
          <option key={id} value={id} disabled={count === 0 && id !== value}>
            {name}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      >
        <path
          d="m4 6 4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** Library and style, each only when there is something to choose. */
export function SourceFilters({
  libraries,
  address,
  onChange,
  className,
}: {
  libraries: readonly LibraryInfo[];
  address: Address;
  onChange: Change;
  className?: string;
}) {
  const styles = getStyles(libraries, address.library);
  const hasLibraries = libraries.length > 1;
  const hasStyles = styles.length > 1;
  if (!hasLibraries && !hasStyles) return null;

  return (
    <div className={cn("flex gap-2 *:flex-1", className)}>
      {hasLibraries && (
        <Choose
          label="Library"
          all="All libraries"
          value={address.library}
          choices={libraries}
          onChange={(library) => onChange({ library })}
        />
      )}
      {hasStyles && (
        <Choose
          label="Style"
          all="All styles"
          value={address.style}
          choices={styles}
          onChange={(style) => onChange({ style })}
        />
      )}
    </div>
  );
}

type CategoryProps = {
  categories: View["categories"];
  address: Address;
  onChange: Change;
};

/** For narrow screens: the phone's own picker is quickest for this many. */
export function CategorySelect({
  categories,
  address,
  onChange,
}: CategoryProps) {
  return (
    <Choose
      label="Category"
      all="All categories"
      value={address.category}
      choices={categories}
      onChange={(category) => onChange({ category })}
    />
  );
}

export function CategoryList({ categories, address, onChange }: CategoryProps) {
  const list = useRef<HTMLElement>(null);

  // Opened by a link, the current row may be far down. Only the list scrolls.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (!list.current || !row) return;
    const below =
      row.getBoundingClientRect().bottom -
      list.current.getBoundingClientRect().bottom;
    if (below > 0) list.current.scrollTop += below + 24;
  }, []);

  const total = categories.reduce((sum, { count }) => sum + count, 0);
  const rows = [{ id: "", name: "All", count: total }, ...categories];
  const rowClass =
    "flex min-h-7 items-center justify-between gap-2 rounded-md px-3 py-1 text-sm pointer-coarse:min-h-11";

  return (
    <nav
      ref={list}
      aria-label="Icon categories"
      className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto pt-2 pb-6 [scrollbar-width:thin] max-xl:hidden"
    >
      <ul>
        {rows.map(({ id, name, count }) => {
          const isCurrent = id === address.category;
          const content = (
            <>
              {name}
              <span className="text-xs tabular-nums">
                {count.toLocaleString("en-GB")}
              </span>
            </>
          );
          return (
            <li key={id}>
              {count === 0 && !isCurrent ? (
                <a
                  role="link"
                  aria-disabled
                  className={cn(rowClass, "text-muted-foreground opacity-45")}
                >
                  {content}
                </a>
              ) : (
                <Link
                  href={toHref("", {
                    query: address.query,
                    library: address.library,
                    style: address.style,
                    category: id,
                  })}
                  prefetch={false}
                  onNavigate={(event) => {
                    event.preventDefault();
                    if (!isCurrent) onChange({ category: id });
                  }}
                  aria-current={isCurrent || undefined}
                  className={cn(
                    rowClass,
                    focusRing,
                    "transition-colors duration-150 ease-[ease] focus-visible:-outline-offset-2 motion-reduce:transition-none",
                    isCurrent
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
