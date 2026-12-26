"use client";

import {
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/library/avatar/avatar";
import {
  Breadcrumbs,
  type Breadcrumb,
} from "@/library/breadcrumbs/breadcrumbs";
import {
  CommandMenu,
  type CommandMenuItem,
} from "@/library/command-menu/command-menu";
import { Menu, type MenuProps } from "@/library/menu/menu";

export interface AppHeaderProps extends Omit<
  ComponentProps<"header">,
  "title" | "children"
> {
  /** What this page is. Leave it out when the part below has the heading. */
  title?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  /** A line under the title with something the title can't say. */
  detail?: ReactNode;
  /** One or two buttons for this page. */
  actions?: ReactNode;
  /** The way back up, from the first page to this one. It stays in sight while the page scrolls. */
  breadcrumbs?: readonly Breadcrumb[];
  /** Everything the search finds: pages and actions. Without it there is no search. */
  searchItems?: readonly CommandMenuItem[];
  /** On the search button and in its field. */
  searchLabel?: string;
  /** Keeps the last picks in the browser under this name. */
  searchRecentKey?: string;
  /** Where a search over everything leads. It is the last line of the search. */
  getSearchHref?: (query: string) => string;
  /** The same without an address, for words that shouldn't stand in one. */
  onSearch?: (query: string) => void;
  /** What that line says, such as "Search all notes for rye". */
  getSearchLabel?: (query: string) => string;
  /** Who is signed in, and what their menu holds. */
  account?: {
    name: string;
    /** Such as their email. It stands at the top of the menu. */
    detail?: ReactNode;
    image?: string;
    items: MenuProps["items"];
  };
  /** What screen readers hear before the name on the account button. */
  accountLabel?: string;
  /** A quiet line under the bar, over the whole width, such as "No connection." It is read out when it changes. */
  status?: ReactNode;
  /** Goes first in the bar, such as an `AppSidebarButton`. */
  start?: ReactNode;
  /** The bar stays at the top while the page scrolls. */
  sticky?: boolean;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const subscribeToNothing = () => () => {};

export function AppHeader({
  title,
  headingLevel = 1,
  detail,
  actions,
  breadcrumbs = [],
  searchItems,
  searchLabel = "Search",
  searchRecentKey,
  getSearchHref,
  onSearch,
  getSearchLabel,
  account,
  accountLabel = "Account",
  status,
  start,
  sticky = true,
  linkComponent = "a",
  className,
  ...props
}: AppHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  const isMac = useSyncExternalStore(
    subscribeToNothing,
    () => /mac|iphone|ipad/i.test(navigator.platform),
    () => false,
  );

  return (
    <>
      <header
        {...props}
        className={cn(
          "flex h-14 items-center gap-2 border-b border-border bg-background px-4 text-foreground md:h-16 md:gap-3 md:px-8",
          sticky && "sticky top-0 z-20",
          className,
        )}
      >
        {start && <div className="-ms-2 shrink-0 empty:hidden">{start}</div>}
        <div className="min-w-0 grow">
          {breadcrumbs.length > 0 && (
            <Breadcrumbs items={breadcrumbs} linkComponent={linkComponent} />
          )}
        </div>
        {searchItems && (
          <CommandMenu
            items={searchItems}
            label={searchLabel}
            placeholder={searchLabel}
            recentKey={searchRecentKey}
            getSearchHref={getSearchHref}
            onSearch={onSearch}
            getSearchLabel={getSearchLabel}
            linkComponent={linkComponent}
            trigger={
              <button
                type="button"
                className="flex size-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg text-sm text-muted-foreground transition-[background-color,color] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 md:h-10 md:w-56 md:justify-start md:border md:border-input md:px-3 lg:w-64"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="size-5 shrink-0"
                >
                  <path d="M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM13 13l3.5 3.5" />
                </svg>
                <span className="min-w-0 truncate max-md:sr-only">
                  {searchLabel}
                </span>
                <kbd
                  aria-hidden
                  className="ms-auto hidden min-w-12 text-end font-sans text-sm md:block"
                >
                  {isMac ? "⌘ K" : "Ctrl K"}
                </kbd>
              </button>
            }
          />
        )}
        {account && (
          <Menu
            align="end"
            linkComponent={linkComponent}
            items={[
              {
                label: (
                  <>
                    <span className="block font-semibold text-foreground">
                      {account.name}
                    </span>
                    {account.detail && (
                      <span className="block">{account.detail}</span>
                    )}
                  </>
                ),
                // The groups inside stay groups of their own.
                group: account.items.flatMap((item) =>
                  "group" in item ? [] : item,
                ),
              },
              ...account.items.filter((item) => "group" in item),
            ]}
            trigger={
              <button
                type="button"
                className="-me-1 grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full transition-[scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none md:me-0"
              >
                <Avatar aria-hidden name={account.name} src={account.image} />
                <span className="sr-only">
                  {accountLabel}, {account.name}
                </span>
              </button>
            }
          />
        )}
      </header>
      {/* There while empty, or what comes later isn't read out. */}
      <div
        role="status"
        className="bg-muted text-sm text-pretty wrap-anywhere text-foreground"
      >
        {status && <div className="px-4 py-1.5 md:px-8">{status}</div>}
      </div>
      {title && (
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 bg-background px-4 pt-6 pb-4 text-foreground md:px-8 md:pt-8 md:pb-6">
          <div className="min-w-0">
            <Heading className="text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-3xl">
              {title}
            </Heading>
            {detail && (
              <p className="mt-1 text-pretty wrap-anywhere text-muted-foreground">
                {detail}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 max-sm:w-full max-sm:*:grow">
              {actions}
            </div>
          )}
        </div>
      )}
    </>
  );
}
