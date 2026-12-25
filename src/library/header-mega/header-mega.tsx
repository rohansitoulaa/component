"use client";

import { Drawer } from "@base-ui/react/drawer";
import { NavigationMenu } from "@base-ui/react/navigation-menu";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";
import { IconButton } from "@/library/icon-button/icon-button";
import { SearchField } from "@/library/search-field/search-field";

export type HeaderMegaLink = {
  label: ReactNode;
  href: string;
  /** The page the reader is on. */
  current?: boolean;
};

export type HeaderMegaItem = HeaderMegaLink & {
  /** A price, or when it is back. */
  detail?: ReactNode;
  /** The picture shown while this link is pointed at, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
};

export type HeaderMegaGroup = {
  label: ReactNode;
  /** The page with all of the group. Pointing at it shows the group's first picture. */
  href?: string;
  links: readonly HeaderMegaItem[];
};

export type HeaderMegaMenu = {
  label: string;
  /** Two to six. */
  groups: readonly HeaderMegaGroup[];
  /** A link to everything, under the groups. */
  all?: HeaderMegaLink;
};

export interface HeaderMegaProps extends ComponentProps<"header"> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** Each opens a panel as wide as the page. */
  menus: readonly HeaderMegaMenu[];
  /** Plain links after the menus. */
  links?: readonly HeaderMegaLink[];
  /** How many things are in the bag. */
  bagCount?: number;
  /** Where the bag leads. Without it there is no bag. */
  bagHref?: string;
  /** Called with the words when someone searches. Without this and `action` there is no search. */
  onSearch?: (query: string) => void;
  /** The address of the page with the results. A server action can't be passed here. It gets `q` in its address, so searching also works without scripts. Without `onSearch` it always goes there. */
  action?: string;
  /** Groups side by side in the panel. */
  columns?: 2 | 3;
  /** Shows the large picture in the panel. */
  pictures?: boolean;
  bagLabel?: string;
  /** What screen readers hear for the bag. */
  formatBag?: (count: number) => string;
  /** What screen readers call the search. */
  searchLabel?: string;
  /** In the empty search field. A phone has room for one word. */
  searchPlaceholder?: string;
  /** What the menu button and the drawer are called. */
  menuLabel?: string;
  /** What the drawer's close button is called. */
  closeLabel?: string;
  /** In the drawer, the link to a group's own page. */
  allLabel?: string;
  /** What screen readers call the list of links. */
  navLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

function countBag(count: number) {
  if (count === 0) return "Bag, empty";
  return `Bag, ${count} ${count === 1 ? "item" : "items"}`;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A link in the bar, and the inside of a button that opens a panel. */
const barItem =
  "flex h-11 items-center gap-1.5 rounded-lg px-3 text-base whitespace-nowrap transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150";

/** A key press opens and closes at once. */
function isFromKeyboard(event: Event | undefined) {
  if (!event) return false;
  if (event.type.startsWith("key") || event.type.startsWith("focus")) {
    return true;
  }
  return event.type === "click" && (event as MouseEvent).detail === 0;
}

const subscribeToNothing = () => () => {};

export function HeaderMega({
  logo,
  homeHref = "/",
  menus,
  links = [],
  bagCount = 0,
  bagHref,
  onSearch,
  action,
  columns = 2,
  pictures = true,
  bagLabel = "Bag",
  formatBag = countBag,
  searchLabel = "Search the shop",
  searchPlaceholder = "Search",
  menuLabel = "Menu",
  closeLabel = "Close the menu",
  allLabel = "See them all",
  navLabel = "Main",
  linkComponent: Link = "a",
  className,
  ...props
}: HeaderMegaProps) {
  const [menu, setMenu] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  /** The last change came from the keyboard. */
  const [instant, setInstant] = useState(false);
  /** The links are too wide for the bar, so it keeps the menu button. */
  const [crowded, setCrowded] = useState(false);
  const [searching, setSearching] = useState(false);
  /** The menus that have been open. Their pictures load then, not with the page. */
  const [seen, setSeen] = useState<readonly number[]>([]);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const canSearch = Boolean(onSearch || action);
  const bar = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const [box, row] = [room.current, list.current];
    if (!box || !row) return;
    function fit() {
      if (!box || !row || box.clientWidth === 0) return;
      setCrowded(row.offsetWidth > box.clientWidth);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  // The browser's Back changes the page under it.
  useEffect(() => {
    if (!drawerOpen) return;
    const close = () => setDrawerOpen(false);
    addEventListener("popstate", close);
    return () => removeEventListener("popstate", close);
  }, [drawerOpen]);

  // A wider window can have room for the links again.
  useEffect(() => {
    if (!drawerOpen || !bar.current) return;
    const observer = new ResizeObserver(() => {
      if (button.current?.offsetWidth === 0) setDrawerOpen(false);
    });
    observer.observe(bar.current);
    return () => observer.disconnect();
  }, [drawerOpen]);

  return (
    <header
      {...props}
      ref={bar}
      className={cn(
        "relative z-40 w-full bg-background px-4 text-foreground md:px-8 xl:px-20",
        className,
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 lg:h-20 lg:gap-4">
        <div className="relative flex h-full min-w-0 grow items-center gap-6 xl:gap-12">
          <Link
            href={homeHref}
            className={cn(
              "inline-flex min-h-11 min-w-0 items-center rounded-md text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere lg:max-w-64 lg:shrink-0",
              // On a phone the open search lies over the name.
              canSearch && "mr-13 noscript:mr-0 lg:mr-0",
              searching && "max-md:invisible",
              focusRing,
            )}
          >
            {logo}
          </Link>

          <div
            ref={room}
            className={cn(
              "hidden h-full min-w-0 grow noscript:hidden! lg:block",
              // Still measured, so the links can come back.
              crowded && "invisible overflow-clip",
            )}
          >
            <NavigationMenu.Root
              aria-label={navLabel}
              delay={100}
              closeDelay={100}
              value={menu}
              onValueChange={(next, details) => {
                setInstant(isFromKeyboard(details.event));
                setMenu(next);
                if (next !== null && !seen.includes(next)) {
                  setSeen([...seen, next]);
                }
              }}
              className="h-full"
            >
              <NavigationMenu.List
                ref={list}
                className="flex h-full w-max items-center gap-1 xl:-ml-3"
              >
                {menus.map((entry, index) => (
                  <NavigationMenu.Item key={index} value={index}>
                    {/* As tall as the bar, so the way to the panel has no gap. */}
                    <NavigationMenu.Trigger className="group flex h-20 cursor-pointer items-center outline-none">
                      <span
                        className={cn(
                          barItem,
                          "group-hover:bg-accent group-hover:text-accent-foreground group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring group-data-popup-open:bg-accent group-data-popup-open:text-accent-foreground",
                        )}
                      >
                        {entry.label}
                        <Chevron className="group-data-popup-open:rotate-180" />
                      </span>
                    </NavigationMenu.Trigger>
                    {/* In the page before it opens, so its links can be found. */}
                    <NavigationMenu.Content keepMounted className="w-full">
                      <Panel
                        menu={entry}
                        columns={columns}
                        pictures={pictures}
                        loadPictures={seen.includes(index)}
                        linkComponent={Link}
                      />
                    </NavigationMenu.Content>
                  </NavigationMenu.Item>
                ))}
                {links.map(({ label, href, current }) => (
                  <NavigationMenu.Item key={href}>
                    <NavigationMenu.Link
                      active={current}
                      render={<Link href={href} />}
                      className={cn(
                        barItem,
                        focusRing,
                        "hover:bg-accent hover:text-accent-foreground",
                        current && "font-semibold",
                      )}
                    >
                      {label}
                    </NavigationMenu.Link>
                  </NavigationMenu.Item>
                ))}
              </NavigationMenu.List>
              {/* Inside the header, so it takes its colours and sticks with it. */}
              <NavigationMenu.Portal container={bar}>
                <NavigationMenu.Positioner className="absolute! inset-x-0! top-full! bottom-auto! w-full! transform-none!">
                  <NavigationMenu.Popup
                    render={<div />}
                    className={cn(
                      "max-h-[calc(100svh-5rem)] w-full overflow-y-auto overscroll-contain border-b border-border bg-background px-8 text-foreground outline-none transition-[opacity,translate] duration-200 ease-(--ease) motion-reduce:translate-y-0! xl:px-20 motion-safe:data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-ending-style:duration-150 motion-safe:data-starting-style:-translate-y-2 data-starting-style:opacity-0",
                      instant && "transition-none",
                    )}
                  >
                    <NavigationMenu.Viewport className="relative w-full" />
                  </NavigationMenu.Popup>
                </NavigationMenu.Positioner>
              </NavigationMenu.Portal>
            </NavigationMenu.Root>
          </div>

          {canSearch && (
            <form
              role="search"
              action={action}
              onSubmit={(event) => {
                const data = new FormData(event.currentTarget);
                const query = String(data.get("q") ?? "").trim();
                // Nobody here takes it, so the browser opens the page with the results.
                if (query && action && !onSearch) return;
                event.preventDefault();
                if (query) onSearch?.(query);
              }}
              onFocus={(event) =>
                setSearching(event.target instanceof HTMLInputElement)
              }
              onBlur={(event) => {
                const input = event.currentTarget.querySelector("input");
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setSearching(Boolean(input?.value));
                }
              }}
              // It opens over the name on a phone and into its own room on a
              // wide screen. The room itself doesn't catch any clicks.
              className="pointer-events-none absolute noscript:hidden! inset-y-0 right-0 flex w-full items-center md:w-80 lg:static lg:ml-auto lg:w-56 lg:shrink-0 xl:w-72 [&_button]:pointer-events-auto [&_input]:pointer-events-auto"
            >
              <SearchField
                name="q"
                label={searchLabel}
                placeholder={searchPlaceholder}
                autoComplete="off"
                enterKeyHint="search"
                className="flex justify-end"
              />
              {/* Enter presses it. Without an `action` that would only reload the
                  page, so it waits for the scripts. */}
              <button type="submit" hidden disabled={!ready && !action} />
            </form>
          )}
        </div>

        {bagHref && (
          <Link
            href={bagHref}
            aria-label={formatBag(bagCount)}
            className={getButtonClass({
              variant: "ghost",
              className: cn(
                "h-11 shrink-0 gap-2 px-3 text-base",
                // Its text ends with the page when nothing comes after it.
                !crowded && "lg:-mr-3",
              ),
            })}
          >
            {bagLabel}
            {bagCount > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-sm leading-none text-primary-foreground tabular-nums">
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            )}
          </Link>
        )}

        <Drawer.Root
          open={drawerOpen}
          onOpenChange={(next, details) => {
            setInstant(isFromKeyboard(details.event));
            setDrawerOpen(next);
          }}
          swipeDirection="right"
        >
          <Drawer.Trigger
            render={
              <IconButton
                ref={button}
                label={menuLabel}
                variant="outline"
                className={cn(
                  "size-11 noscript:hidden",
                  !crowded && "lg:hidden",
                )}
              >
                <MenuIcon />
              </IconButton>
            }
          />
          <Drawer.Portal>
            {/* Always a dark layer. The class is for projects that set the mode
                with one. */}
            <Drawer.Backdrop
              className={cn(
                "dark fixed inset-0 z-50 bg-background/70 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [color-scheme:dark] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:duration-150",
                instant && "transition-none",
              )}
            />
            <Drawer.Viewport className="fixed inset-0 z-50 overflow-clip">
              <Drawer.Popup
                className={cn(
                  "ml-auto flex h-full w-[calc(100%-3rem)] max-w-md [transform:translateX(var(--drawer-swipe-movement-x))] flex-col bg-background text-foreground outline-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateX(100%)] data-ending-style:duration-200 data-starting-style:[transform:translateX(100%)] data-swiping:transition-none data-swiping:select-none motion-reduce:duration-150 motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0",
                  instant && "transition-none",
                )}
              >
                <div className="flex h-16 shrink-0 items-center justify-between gap-4 pr-4 pl-6">
                  <Drawer.Title className="min-w-0 truncate text-xl font-bold tracking-[-0.02em]">
                    {menuLabel}
                  </Drawer.Title>
                  <Drawer.Close
                    render={
                      <IconButton label={closeLabel} className="size-11">
                        <svg
                          aria-hidden
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                        >
                          <path d="m5 5 10 10M15 5 5 15" />
                        </svg>
                      </IconButton>
                    }
                  />
                </div>
                <Drawer.Content className="min-h-0 grow overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  <nav
                    aria-label={navLabel}
                    onClick={(event) => {
                      if (!(event.target as Element).closest("a")) return;
                      setInstant(false);
                      setDrawerOpen(false);
                    }}
                  >
                    {menus.map((entry, index) => (
                      <div key={index} className="mb-4">
                        {menus.length > 1 && (
                          <p className="py-2 text-base text-muted-foreground">
                            {entry.label}
                          </p>
                        )}
                        <ul className="divide-y divide-border border-y border-border">
                          {entry.groups.map((group, at) => (
                            <li key={at}>
                              <DrawerGroup
                                group={group}
                                allLabel={allLabel}
                                linkComponent={Link}
                              />
                            </li>
                          ))}
                          {entry.all && (
                            <li>
                              <DrawerLink {...entry.all} linkComponent={Link} />
                            </li>
                          )}
                        </ul>
                      </div>
                    ))}
                    {links.length > 0 && (
                      <ul>
                        {links.map((entry) => (
                          <li key={entry.href}>
                            <DrawerLink {...entry} linkComponent={Link} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </nav>
                </Drawer.Content>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>

        <noscript>
          {/* The menus open with a script. This one opens without. */}
          <details className="group">
            <summary
              aria-label={menuLabel}
              className={cn(
                "grid size-11 cursor-pointer list-none place-items-center rounded-lg border border-border bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden",
                focusRing,
              )}
            >
              <MenuIcon className="size-5" />
            </summary>
            <div className="absolute inset-x-0 top-full max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain border-b border-border bg-background px-4 pt-4 pb-10 md:px-8 xl:px-20">
              <div className="mx-auto w-full max-w-7xl">
                {action && (
                  <form
                    role="search"
                    action={action}
                    className="mb-6 flex gap-2"
                  >
                    <input
                      type="search"
                      name="q"
                      required
                      aria-label={searchLabel}
                      placeholder={searchPlaceholder}
                      autoComplete="off"
                      className="h-11 w-full max-w-md min-w-0 rounded-lg border border-input bg-card px-3 text-base text-card-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-hidden"
                    />
                    <button
                      type="submit"
                      className={getButtonClass({ className: "h-11 shrink-0" })}
                    >
                      {searchPlaceholder}
                    </button>
                  </form>
                )}
                <nav aria-label={navLabel}>
                  <PlainMenu menus={menus} links={links} linkComponent={Link} />
                </nav>
              </div>
            </div>
          </details>
        </noscript>
      </div>
    </header>
  );
}

/** Every link in a plain list, for a page without scripts. */
function PlainMenu({
  menus,
  links,
  linkComponent: Link,
}: {
  menus: readonly HeaderMegaMenu[];
  links: readonly HeaderMegaLink[];
  linkComponent: ElementType;
}) {
  return (
    <>
      {menus.map(({ label, groups, all }, index) => (
        <div key={index} className="mb-4">
          {menus.length > 1 && (
            <p className="py-2 text-base text-muted-foreground">{label}</p>
          )}
          <ul className="grid gap-x-6 gap-y-6 md:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {groups.map((group, at) => (
              <li key={at} className="min-w-0">
                {group.href ? (
                  <Link
                    href={group.href}
                    className={cn(drawerRow, "text-lg font-semibold")}
                  >
                    {group.label}
                  </Link>
                ) : (
                  <p className="py-2 text-lg font-semibold wrap-anywhere">
                    {group.label}
                  </p>
                )}
                <ul>
                  {group.links.map((item, each) => (
                    <li key={each}>
                      <ItemLink {...item} linkComponent={Link} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {all && <DrawerLink {...all} linkComponent={Link} />}
        </div>
      ))}
      {links.length > 0 && (
        <ul>
          {links.map((entry) => (
            <li key={entry.href}>
              <DrawerLink {...entry} linkComponent={Link} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** The groups, and one large picture of the link that is pointed at. */
function Panel({
  menu,
  columns,
  pictures,
  loadPictures,
  linkComponent: Link,
}: {
  menu: HeaderMegaMenu;
  columns: 2 | 3;
  pictures: boolean;
  loadPictures: boolean;
  linkComponent: ElementType;
}) {
  const shots = pictures
    ? menu.groups.flatMap(({ links }, group) =>
        links.flatMap((item, at) =>
          item.image ? [{ ...item, key: `${group}-${at}` }] : [],
        ),
      )
    : [];
  const [shown, setShown] = useState(shots[0]?.key);
  const shot = shots.find(({ key }) => key === shown) ?? shots[0];

  /** Points the picture at a link, or leaves it when there is none. */
  function show(key: string | undefined) {
    return {
      onPointerEnter: () => key && setShown(key),
      onFocus: () => key && setShown(key),
    };
  }

  const row =
    "-mx-2 flex flex-wrap items-baseline gap-x-2 rounded-lg px-2 py-1.5 wrap-anywhere transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-12 gap-x-6 pt-6 pb-10 xl:gap-x-8 xl:pb-12">
      <div
        className={cn(
          "min-w-0",
          shot
            ? columns === 3
              ? "col-span-7"
              : "col-span-6 xl:col-span-5"
            : "col-span-12",
        )}
      >
        <ul
          className={cn(
            "grid gap-x-6 gap-y-8 xl:gap-x-8",
            shot
              ? columns === 3
                ? "grid-cols-3"
                : "grid-cols-2"
              : columns === 3
                ? "grid-cols-3"
                : "grid-cols-4",
          )}
        >
          {menu.groups.map(({ label, href, links }, group) => {
            const first = shots.find(({ key }) => key.startsWith(`${group}-`));
            const name = "text-xl leading-snug font-semibold";
            return (
              <li key={group} className="min-w-0">
                {href ? (
                  <NavigationMenu.Link
                    closeOnClick
                    render={<Link href={href} />}
                    className={cn(row, name)}
                    {...show(first?.key)}
                  >
                    {label}
                  </NavigationMenu.Link>
                ) : (
                  <p className={cn("py-1.5 wrap-anywhere", name)}>{label}</p>
                )}
                <ul className="mt-1">
                  {links.map((item, at) => {
                    const key = `${group}-${at}`;
                    return (
                      <li key={at}>
                        <NavigationMenu.Link
                          closeOnClick
                          active={item.current}
                          render={<Link href={item.href} />}
                          className={cn(
                            row,
                            "group text-base",
                            item.current && "font-semibold",
                          )}
                          {...show(
                            shots.some((each) => each.key === key)
                              ? key
                              : undefined,
                          )}
                        >
                          {item.label}
                          {item.detail && (
                            <span className="text-muted-foreground tabular-nums group-hover:text-accent-foreground">
                              {item.detail}
                            </span>
                          )}
                        </NavigationMenu.Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
        {menu.all && (
          <NavigationMenu.Link
            closeOnClick
            active={menu.all.current}
            render={<Link href={menu.all.href} />}
            className={cn(
              row,
              "mt-6 inline-flex text-base underline decoration-1 underline-offset-4",
            )}
          >
            {menu.all.label}
          </NavigationMenu.Link>
        )}
      </div>
      {shot && (
        // The links already say it.
        <div
          aria-hidden
          className={cn(
            "col-end-13 min-w-0 pt-1.5",
            columns === 3 ? "col-start-9" : "col-start-7",
          )}
        >
          {/* Two pictures that swap add up to one, so the ground between them
              never shows. */}
          <div className="relative isolate aspect-4/3 overflow-hidden rounded-xl bg-muted">
            <div className="absolute inset-0 isolate">
              {shots.map(({ key, image }) => (
                <div
                  key={key}
                  className={cn(
                    "absolute inset-0 mix-blend-plus-lighter transition-opacity duration-200 ease-linear motion-reduce:duration-150 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                    key !== shot.key && "opacity-0",
                  )}
                >
                  {loadPictures && image}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 flex flex-wrap gap-x-2 text-lg wrap-anywhere">
            <span className="font-semibold">{shot.label}</span>
            {shot.detail && (
              <span className="text-muted-foreground tabular-nums">
                {shot.detail}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}

const drawerRow =
  "-mx-2 flex min-h-12 items-center gap-4 rounded-lg px-2 py-2 wrap-anywhere focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

function DrawerLink({
  label,
  href,
  current,
  linkComponent: Link,
}: HeaderMegaLink & { linkComponent: ElementType }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(drawerRow, "text-lg", current && "font-semibold")}
    >
      {label}
    </Link>
  );
}

function ItemLink({
  label,
  href,
  current,
  detail,
  linkComponent: Link,
}: HeaderMegaItem & { linkComponent: ElementType }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        drawerRow,
        "min-h-11 justify-between text-base",
        current && "font-semibold",
      )}
    >
      <span className="min-w-0">{label}</span>
      {detail && (
        <span className="shrink-0 text-muted-foreground tabular-nums">
          {detail}
        </span>
      )}
    </Link>
  );
}

function DrawerGroup({
  group: { label, href, links },
  allLabel,
  linkComponent: Link,
}: {
  group: HeaderMegaGroup;
  allLabel: string;
  linkComponent: ElementType;
}) {
  const [open, setOpen] = useState(() => links.some(({ current }) => current));
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cn(
          drawerRow,
          "w-[calc(100%+1rem)] cursor-pointer justify-between text-left text-lg font-semibold",
        )}
      >
        <span className="min-w-0">{label}</span>
        <Chevron className={open ? "rotate-180" : ""} />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="pb-3 transition-opacity duration-150 motion-reduce:duration-150 starting:opacity-0"
      >
        {links.map((item, index) => (
          <li key={index}>
            <ItemLink {...item} linkComponent={Link} />
          </li>
        ))}
        {href && (
          <li>
            <Link
              href={href}
              className={cn(
                drawerRow,
                "min-h-11 text-base underline decoration-1 underline-offset-4",
              )}
            >
              <span>
                {allLabel}
                <span className="sr-only">, {label}</span>
              </span>
            </Link>
          </li>
        )}
      </ul>
    </>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      className={className}
    >
      <path d="M3 7h14M3 13h14" />
    </svg>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "size-4 shrink-0 transition-[rotate] duration-(--duration) ease-(--ease) motion-reduce:transition-none",
        className,
      )}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}
