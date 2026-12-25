"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Dated } from "@/registry/badge";
import type { Category } from "@/registry/groups";
import { Badge } from "./badge";
import { rowClass, useRowEffects } from "./row-effects";
import { focusRing } from "./styles";

export type NavEntry = Dated & {
  name: string;
  title: string;
  category: string;
  subCategory?: string;
  href: string;
};

/** One with a page of its own that the home page doesn't lead to has a link. */
export type NavCategory = Category<NavEntry> & {
  page?: { href: string; label: string };
};
export type NavProps = { categories: NavCategory[]; builtOn: string };

function NavLink({
  href,
  children,
  onNavigate,
}: {
  href: string;
  children: React.ReactNode;
  onNavigate?: () => void;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const current = usePathname() === href;
  const router = useRouter();

  useEffect(() => {
    // A row that was just clicked is in view, and must not move.
    if (!current || link.current?.matches(":hover, :focus")) return;
    link.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <Link
      ref={link}
      href={href}
      onClick={onNavigate}
      onNavigate={(event) => {
        // Starting on the next page can hold up the first frame of the ripple,
        // so that frame goes first.
        event.preventDefault();
        requestAnimationFrame(() => setTimeout(() => router.push(href)));
      }}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-9 items-center justify-between gap-2 rounded-md px-3 py-1 text-sm transition-colors",
        rowClass,
        focusRing,
        current
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground focus-visible:text-foreground data-picked:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

function Count({ children }: { children: number }) {
  return (
    <span className="text-xs font-normal text-muted-foreground tabular-nums">
      {children}
    </span>
  );
}

function EntryList({
  entries,
  builtOn,
  onNavigate,
}: {
  entries: NavEntry[];
  builtOn: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="flex flex-col gap-0.5">
      {entries.map((entry) => (
        <li key={entry.name}>
          <NavLink href={entry.href} onNavigate={onNavigate}>
            {entry.title}
            <Badge entry={entry} builtOn={builtOn} />
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

const summaryClass = cn(
  "flex min-h-9 cursor-pointer list-none items-center gap-2 rounded-md px-3 py-1 text-sm [&::-webkit-details-marker]:hidden",
  rowClass,
  focusRing,
);

function Chevron({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={cn(
        "ml-auto size-4 text-muted-foreground transition-transform",
        className,
      )}
    >
      <path
        d="m6 4 4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sidebar({
  categories,
  builtOn,
  onNavigate,
}: NavProps & { onNavigate?: () => void }) {
  const list = useRef<HTMLElement>(null);
  useRowEffects(list);

  return (
    <nav ref={list} aria-label="Components" className="flex flex-col gap-6">
      <NavLink href="/" onNavigate={onNavigate}>
        All components
      </NavLink>
      {categories.map((category) => (
        <details key={category.name} open className="group/category">
          <summary className={cn(summaryClass, "text-lg font-bold")}>
            {category.name}
            <Count>{category.count}</Count>
            <Chevron className="group-open/category:rotate-90" />
          </summary>
          <div className="mt-1 flex flex-col gap-0.5">
            {category.page && (
              <NavLink href={category.page.href} onNavigate={onNavigate}>
                {category.page.label}
              </NavLink>
            )}
            {category.groups.map((group) => {
              const list = (
                <EntryList
                  key={group.name ?? ""}
                  entries={group.items}
                  builtOn={builtOn}
                  onNavigate={onNavigate}
                />
              );
              if (!group.name) return list;
              return (
                <details
                  key={group.name}
                  open
                  className="group/group open:pb-3"
                >
                  <summary className={cn(summaryClass, "font-semibold")}>
                    {group.name}
                    <Count>{group.items.length}</Count>
                    <Chevron className="group-open/group:rotate-90" />
                  </summary>
                  {list}
                </details>
              );
            })}
          </div>
        </details>
      ))}
    </nav>
  );
}
