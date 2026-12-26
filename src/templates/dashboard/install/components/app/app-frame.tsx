"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  use,
  useDeferredValue,
  useMemo,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { AppHeader } from "@/library/app-header/app-header";
import { AppSidebar } from "@/library/app-sidebar/app-sidebar";
import { BottomBar } from "@/library/bottom-bar/bottom-bar";
import { Toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { app } from "../../lib/app";
import type { MenuItem } from "../../lib/app-type";
import type { Counts, Me, Result } from "../../lib/data/types";
import { hasPage, type Has } from "../../lib/data/has";
import { formatDate } from "../../lib/dates";
import { may } from "../../lib/may";
import { getNotePath, getNotesPath, readAddress } from "../../lib/query";
import { texts } from "../../lib/texts";
import { getFirstName } from "../../lib/words";
import {
  AppProvider,
  sayProblem,
  useApp,
  useIsOnline,
  type Actions,
  type Go,
} from "./app-context";
import { ExampleBar } from "./example-bar";
import { Icon } from "./icons";
import { getDay } from "./note-words";

/** What is round every page: the menu, and what the pages need from the app. */
export function AppFrame({
  me,
  counts,
  actions,
  has,
  base = "",
  go,
  refresh,
  isOnline,
  children,
}: {
  /** Left out while it isn't known yet. Then there is only the menu. */
  me?: Me;
  /** The page doesn't wait for them. */
  counts?: Result<Counts> | Promise<Result<Counts>>;
  actions?: Actions;
  /** What isn't left out in lib/data/own.ts. */
  has?: Has;
  base?: string;
  /** The router does it, unless something else has to. */
  go?: Go;
  refresh?: () => void;
  /** The browser says it, unless something else has to. */
  isOnline?: boolean;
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
    path === `${base}${app.listPath}`
      ? getNotesPath({
          ...readAddress(Object.fromEntries(search)),
          sort: undefined,
          page: 1,
        })
      : path.slice(base.length);
  const items = getItems(app.menu.items, me, has);
  const isInMenu = items.some(({ href }) => href === open);

  const toItem = ({ label, href, icon, count }: MenuItem) => ({
    label,
    href: href.startsWith("/") ? base + href : href,
    icon: <Icon name={icon} />,
    count:
      count && numbers?.ok && has?.getCounts !== false
        ? numbers.data[count.of]
        : undefined,
    countLabel: count?.label,
    // A filter that has no line of its own still belongs to its page.
    current:
      href === open || (!isInMenu && open.startsWith(`${href}?`)) || undefined,
  });

  const value = useMemo(
    () =>
      me &&
      actions &&
      has && {
        me,
        actions,
        has,
        base,
        go:
          go ??
          ((href, { replace, scroll } = {}) =>
            replace
              ? router.replace(href, { scroll })
              : router.push(href, { scroll })),
        refresh: refresh ?? (() => router.refresh()),
      },
    [me, actions, has, base, go, refresh, router],
  );

  const isPhone = usePhone();
  const endItems = getItems(app.menu.endItems, me, has);
  const everything = [...items, ...endItems];
  const inBar = everything.filter((item) => item.inBar).slice(0, 3);
  const rest = everything.filter((item) => !inBar.includes(item));
  const newPath = getNotePath("new");
  const write = has?.addNote && {
    label: texts.pages.new,
    href: base + newPath,
    icon: <Icon name="write" />,
    current: open === newPath,
    isAction: true,
  };

  return (
    <>
      <SkipLink />
      <AppSidebar
        brand={{
          name: me?.place.name ?? app.place,
          href: `${base}${items[0]?.href ?? app.listPath}`,
        }}
        groups={[{ items: items.map(toItem) }]}
        endItems={endItems.map(toItem)}
        phoneBar={false}
        rememberAs="app-menu"
        linkComponent={SiteLink}
        className="tabular-nums"
      >
        <ExampleBar />
        <main id="content" tabIndex={-1} className="outline-none">
          {value ? (
            <AppProvider value={value} isOnline={isOnline}>
              {children}
            </AppProvider>
          ) : (
            children
          )}
        </main>
        <BottomBar
          items={[
            ...inBar.slice(0, 2).map(toItem),
            ...(write ? [write] : []),
            ...inBar.slice(2).map(toItem),
          ]}
          moreItems={rest.map(toItem)}
          moreLabel={texts.frame.more}
          linkComponent={SiteLink}
        />
      </AppSidebar>
      {/* On a phone the buttons are at the bottom, and a message would take a
          tap that was meant for one of them. */}
      <Toast position={isPhone ? "top-center" : "bottom-right"} />
    </>
  );
}

/** What there is and this person may open. Before anybody is known, only what
    is for all. */
const getItems = (items: MenuItem[], me?: Me, has?: Has) =>
  items.filter(
    ({ href, right }) =>
      (!has || hasPage(has, href)) && (!right || (me && may(me, right))),
  );

const phone = "(width < 48rem)";
function subscribeToWidth(onChange: () => void) {
  const query = matchMedia(phone);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const usePhone = () =>
  useSyncExternalStore(
    subscribeToWidth,
    () => matchMedia(phone).matches,
    () => false,
  );

/** The bar and the title of a page. The menu, the search and the person are the same on each. */
export function PageHeader(
  props: Pick<
    ComponentProps<typeof AppHeader>,
    | "title"
    | "detail"
    | "actions"
    | "breadcrumbs"
    | "headClassName"
    | "searchButton"
  >,
) {
  const { me, to, go, actions, has, onSearched } = useApp();
  const isOnline = useIsOnline();
  const { signOut } = actions;
  const pages = [
    ...getItems(app.menu.items, me, has),
    ...getItems(app.menu.endItems, me, has).filter(({ href }) =>
      href.startsWith("/"),
    ),
  ];
  const canFind = has.getFound;
  async function find(typed: string) {
    const result = await actions.find(typed);
    if (!result.ok) throw new Error(result.problem);
    const { notes, people } = result.data;
    return [
      ...notes.map(({ id, title, writtenAt, by }) => ({
        id: `note-${id}`,
        group: texts.frame.foundNotes,
        label: title,
        detail: [
          by && getFirstName(by.name),
          formatDate(getDay(writtenAt), { short: true }),
        ]
          .filter(Boolean)
          .join(", "),
        href: to(getNotePath(id)),
      })),
      ...(has.getPerson ? people : []).map(({ id, name, does }) => ({
        id: `person-${id}`,
        group: texts.frame.foundPeople,
        label: name,
        detail: does,
        href: to(`/people/${id}`),
      })),
    ];
  }
  return (
    <AppHeader
      {...props}
      barText={me.place.name}
      findItems={canFind ? find : undefined}
      findFailedText={texts.frame.notFound}
      searchLabel={texts.frame.search}
      status={isOnline ? undefined : texts.frame.offline}
      searchItems={[
        ...(has.addNote
          ? [
              {
                id: "new",
                label: texts.pages.new,
                href: to(getNotePath("new")),
              },
            ]
          : []),
        ...pages.map(({ label, href }) => ({
          id: href,
          group: texts.frame.goTo,
          label,
          href: to(href),
        })),
      ]}
      getSearchHref={
        app.searchInAddress ? (q) => to(getNotesPath({ q })) : undefined
      }
      onSearch={(q) => {
        onSearched(q);
        go(to(getNotesPath()));
      }}
      getSearchLabel={texts.frame.getSearch}
      account={{
        name: me.name,
        detail: texts.frame.getAccount(me.does, me.place.name),
        items: [
          ...(app.who.by
            ? [
                {
                  label: texts.frame.yours,
                  href: to(getNotesPath({ by: me.id })),
                },
              ]
            : []),
          ...(signOut
            ? [
                {
                  label: texts.frame.signOut,
                  onSelect: async () => {
                    const result = await signOut();
                    if (result.ok) go(to("/sign-in"));
                    else sayProblem(result, texts.frame.stillIn);
                  },
                },
              ]
            : []),
        ],
      }}
      linkComponent={SiteLink}
    />
  );
}
