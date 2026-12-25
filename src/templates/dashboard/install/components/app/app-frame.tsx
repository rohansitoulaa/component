"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  use,
  useDeferredValue,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import { AppHeader } from "@/library/app-header/app-header";
import {
  AppSidebar,
  AppSidebarButton,
} from "@/library/app-sidebar/app-sidebar";
import { Toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { app } from "../../lib/app";
import type { MenuItem } from "../../lib/app-type";
import type { Counts, Me, Result } from "../../lib/data/types";
import { getNotesPath, readQuery } from "../../lib/query";
import { AppProvider, useApp, type Actions, type Go } from "./app-context";
import { ExampleBar } from "./example-bar";
import { Icon } from "./icons";

/** What is round every page: the menu, and what the pages need from the app. */
export function AppFrame({
  me,
  counts,
  actions,
  canThrowAway,
  base = "",
  go,
  refresh,
  children,
}: {
  /** Left out while it isn't known yet. Then there is only the menu. */
  me?: Me;
  /** The page doesn't wait for them. */
  counts?: Result<Counts> | Promise<Result<Counts>>;
  actions?: Actions;
  canThrowAway?: boolean;
  base?: string;
  /** The router does it, unless something else has to. */
  go?: Go;
  refresh?: () => void;
  children?: ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams();
  // The menu is drawn at once, and again when the numbers are there. Until
  // new ones have come the old ones stay.
  const shown = useDeferredValue(counts, undefined);
  const numbers = shown instanceof Promise ? use(shown) : shown;

  // Which view of the list is open, without the page and the order.
  const open =
    path === `${base}/notes`
      ? getNotesPath({
          ...readQuery(Object.fromEntries(search)),
          sort: "-written",
          page: 1,
        })
      : path.slice(base.length);
  const isInMenu = app.menu.items.some(({ href }) => href === open);

  const toItem = ({ label, href, icon, count }: MenuItem) => ({
    label,
    href: href.startsWith("/") ? base + href : href,
    icon: <Icon name={icon} />,
    count: count && numbers?.ok ? numbers.data[count.of] : undefined,
    countLabel: count?.label,
    // A filter that has no line of its own still belongs to its page.
    current:
      href === open || (!isInMenu && open.startsWith(`${href}?`)) || undefined,
  });

  const value = useMemo(
    () =>
      me &&
      actions && {
        me,
        actions,
        canThrowAway: canThrowAway ?? false,
        base,
        go:
          go ??
          ((href, { replace, scroll } = {}) =>
            replace
              ? router.replace(href, { scroll })
              : router.push(href, { scroll })),
        refresh: refresh ?? (() => router.refresh()),
      },
    [me, actions, canThrowAway, base, go, refresh, router],
  );

  return (
    <>
      <SkipLink />
      <AppSidebar
        brand={{ name: app.place, href: `${base}${app.menu.items[0].href}` }}
        groups={[{ items: app.menu.items.map(toItem) }]}
        endItems={app.menu.endItems.map(toItem)}
        phoneBar={false}
        rememberAs="app-menu"
        linkComponent={SiteLink}
        className="tabular-nums"
      >
        <ExampleBar />
        <main id="content" tabIndex={-1} className="outline-none">
          {value ? (
            <AppProvider value={value}>{children}</AppProvider>
          ) : (
            children
          )}
        </main>
      </AppSidebar>
      <Toast />
    </>
  );
}

/** The bar and the title of a page. The menu, the search and the person are the same on each. */
export function PageHeader(
  props: Pick<
    ComponentProps<typeof AppHeader>,
    "title" | "detail" | "actions" | "breadcrumbs"
  >,
) {
  const { me, to } = useApp();
  return (
    <AppHeader
      {...props}
      start={<AppSidebarButton />}
      searchLabel="Search notes"
      searchItems={app.menu.items.map(({ label, href }) => ({
        id: href,
        group: "Go to",
        label,
        href: to(href),
      }))}
      getSearchHref={(q) => to(getNotesPath({ q, sort: "-written", page: 1 }))}
      getSearchLabel={(q) => `Search all notes for “${q}”`}
      account={{
        name: me.name,
        detail: `${me.does} at ${app.place}`,
        items: [
          {
            label: "Notes you left",
            href: to(getNotesPath({ by: me.id, sort: "-written", page: 1 })),
          },
        ],
      }}
      linkComponent={SiteLink}
    />
  );
}
