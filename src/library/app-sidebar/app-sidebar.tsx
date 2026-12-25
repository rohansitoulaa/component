"use client";

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Drawer } from "@/library/drawer/drawer";
import { Tooltip } from "@/library/tooltip/tooltip";

export type AppSidebarItem = {
  label: string;
  href: string;
  /** A small decorative icon. It is all that shows once the sidebar is folded. */
  icon: ReactNode;
  /** How many wait there. 0 shows nothing. */
  count?: number;
  /** What screen readers hear after the count, such as "not read". */
  countLabel?: string;
  /** The page that is open. */
  current?: boolean;
};

export type AppSidebarGroup = {
  /** A word or two above the group. The first one rarely needs it. */
  label?: string;
  items: readonly AppSidebarItem[];
};

export interface AppSidebarProps extends ComponentProps<"div"> {
  /** The name of the app or the place, and where it leads. Without a mark its first letter is used. */
  brand: { name: string; href: string; mark?: ReactNode };
  /** The pages, in one to four groups. */
  groups: readonly AppSidebarGroup[];
  /** Pages that stay at the bottom, such as settings and help. */
  endItems?: readonly AppSidebarItem[];
  /** The page beside it. */
  children?: ReactNode;
  /** Whether it starts as icons, for someone who hasn't chosen yet. */
  defaultFolded?: boolean;
  /** Keeps the choice in the browser under this name. Null forgets it. */
  rememberAs?: string | null;
  /** Needed for the small script that restores the choice, when your site has a Content Security Policy. */
  nonce?: string;
  /** The bar with the menu button on a phone. Turn it off when your own header has an `AppSidebarButton`. */
  phoneBar?: boolean;
  /** How long the page takes to slide over, in milliseconds. */
  speed?: number;
  /** What screen readers call the pages. */
  navLabel?: string;
  /** On the button that folds it. */
  foldLabel?: string;
  /** On that button once it is folded. */
  unfoldLabel?: string;
  /** What the menu button on a phone is called. */
  menuLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const Menu = createContext<{ id: string; open: () => void } | null>(null);

const subscribeToNothing = () => () => {};

function read(key: string | null) {
  try {
    return key && localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Runs before the sidebar is drawn, so a folded one is never seen open first. */
const restore = (key: string) =>
  `try{const v=localStorage.getItem(${JSON.stringify(key).replaceAll("<", "\\u003c")});if(v==="true"||v==="false")document.currentScript.parentElement.dataset.folded=v}catch{}`;

const press =
  "transition-[background-color,color] duration-(--duration) ease-(--ease) motion-reduce:duration-150 select-none touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export function AppSidebar({
  brand,
  groups,
  endItems = [],
  children,
  defaultFolded = false,
  rememberAs = "app-sidebar",
  nonce,
  phoneBar = true,
  speed = 220,
  navLabel = "Main",
  foldLabel = "Fold the menu",
  unfoldLabel = "Unfold the menu",
  menuLabel = "Menu",
  linkComponent: Link = "a",
  className,
  ...props
}: AppSidebarProps) {
  const drawerId = useId();
  const [drawerOpen, setDrawerOpen] = useState(false);
  // One object for good. A new one would draw the page beside it again while
  // that still waits for its scripts, and empty what was typed in it.
  const menu = useMemo(
    () => ({ id: drawerId, open: () => setDrawerOpen(true) }),
    [drawerId],
  );
  const page = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);
  const slide = useRef<Animation>(undefined);
  const foldButtonRef = useRef<HTMLButtonElement>(null);

  /** Chosen on this page. It counts more than what the browser kept. */
  const [chosen, setChosen] = useState<boolean>();
  const kept = useSyncExternalStore(
    subscribeToNothing,
    () => read(rememberAs),
    () => null,
  );
  const folded = chosen ?? (kept ? kept === "true" : defaultFolded);
  /** True in the server's HTML, and until the scripts have taken over. */
  const fromServer = useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );

  // In a long list, the page that is open is in sight.
  useLayoutEffect(() => {
    const box = list.current;
    const current = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !current) return;
    const past = current.offsetTop + current.offsetHeight - box.clientHeight;
    if (past > 0) box.scrollTop = past + 8;
  }, []);

  function toggle(event: MouseEvent) {
    const element = page.current;
    const from = element?.getBoundingClientRect().left ?? 0;
    slide.current?.cancel();
    flushSync(() => setChosen(!folded));
    // It is a new element now, in or out of its tooltip.
    foldButtonRef.current?.focus({ preventScroll: true });
    try {
      if (rememberAs) localStorage.setItem(rememberAs, String(!folded));
    } catch {
      // Storage is off. It still folds, and forgets.
    }
    // The keyboard doesn't wait for a movement.
    if (event.detail === 0 || !element) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The page has its new width at once and only slides, so its content is
    // laid out one time.
    const way = from - element.getBoundingClientRect().left;
    slide.current = element.animate(
      [{ translate: `${way}px 0` }, { translate: "0 0" }],
      { duration: speed, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }

  const mark = brand.mark ?? (
    <span className="grid size-8 place-items-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
      {[...brand.name][0]}
    </span>
  );
  const foldText = folded ? unfoldLabel : foldLabel;
  const foldButton = (
    <button
      ref={foldButtonRef}
      type="button"
      aria-label={foldText}
      onClick={toggle}
      className={cn(
        "flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground noscript:hidden",
        press,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0 group-data-[folded=true]/app:-scale-x-100 rtl:-scale-x-100 rtl:group-data-[folded=true]/app:scale-x-100"
      >
        <path d="M3 4.5h14v11H3zM8 4.5v11M13.5 8l-2 2 2 2" />
      </svg>
      <span className={foldedAway}>{foldLabel}</span>
    </button>
  );

  return (
    <Menu value={menu}>
      <div
        {...props}
        // The script below may have changed it already.
        suppressHydrationWarning
        data-folded={folded}
        className={cn(
          "group/app flex min-h-svh flex-col overflow-x-clip bg-muted text-foreground md:flex-row",
          className,
        )}
      >
        {fromServer && rememberAs && (
          <script
            suppressHydrationWarning
            nonce={nonce}
            dangerouslySetInnerHTML={{ __html: restore(rememberAs) }}
          />
        )}
        {phoneBar && (
          <div className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-1 border-b border-border bg-muted px-2 md:hidden">
            <AppSidebarButton label={menuLabel} />
            <Link
              href={brand.href}
              className={cn(
                "min-w-0 truncate rounded-lg px-2 py-2.5 font-semibold",
                press,
              )}
            >
              {brand.name}
            </Link>
          </div>
        )}
        <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col group-data-[folded=true]/app:w-16 md:flex">
          <div className="flex h-16 shrink-0 items-center px-2">
            <Link
              href={brand.href}
              className={cn(
                "flex h-12 min-w-0 grow items-center gap-3 rounded-lg px-2",
                press,
              )}
            >
              <span aria-hidden className="shrink-0 [&_svg]:size-8">
                {mark}
              </span>
              <span className={cn("font-semibold", foldedAway)}>
                {brand.name}
              </span>
            </Link>
          </div>
          <nav
            ref={list}
            aria-label={navLabel}
            className="relative min-h-0 grow overflow-x-hidden overflow-y-auto overscroll-contain px-2 pb-4"
          >
            <Groups groups={groups} link={Link} folds folded={folded} />
          </nav>
          <div className="shrink-0 border-t border-border p-2">
            {endItems.length > 0 && (
              <Groups
                groups={[{ items: endItems }]}
                link={Link}
                folds
                folded={folded}
              />
            )}
            {folded ? (
              <Tooltip content={foldText} side="right">
                {foldButton}
              </Tooltip>
            ) : (
              foldButton
            )}
          </div>
        </aside>
        <div
          ref={page}
          // Its ground goes on past its edge, for while it slides.
          className="relative z-10 min-w-0 grow border-border bg-background after:pointer-events-none after:absolute after:inset-y-0 after:start-full after:w-60 after:bg-background md:border-s"
        >
          {children}
        </div>
      </div>
      <Drawer
        id={drawerId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={brand.name}
        side="left"
        size={300}
      >
        <nav aria-label={navLabel} className="-mx-3">
          <Groups groups={[...groups, { items: endItems }]} link={Link} />
        </nav>
      </Drawer>
    </Menu>
  );
}

export interface AppSidebarButtonProps extends ComponentProps<"button"> {
  /** What the button is called. */
  label?: string;
}

/** Opens the pages on a phone. Put it anywhere in the page beside an `AppSidebar`. */
export function AppSidebarButton({
  label = "Menu",
  className,
  ...props
}: AppSidebarButtonProps) {
  const menu = useContext(Menu);
  if (!menu) return null;

  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      // Opens it before the page's scripts have loaded.
      {...{ command: "show-modal", commandfor: menu.id }}
      onClick={(event) => {
        event.preventDefault();
        menu.open();
      }}
      className={cn(
        "grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-accent hover:text-accent-foreground md:hidden",
        press,
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="size-5"
      >
        <path d="M3 6h14M3 10h14M3 14h14" />
      </svg>
    </button>
  );
}

/** Still read out, and gone from sight before the scripts have loaded too. */
const foldedAway = "min-w-0 truncate group-data-[folded=true]/app:sr-only";

function Groups({
  groups,
  link: Link,
  folds = false,
  folded = false,
}: {
  groups: readonly AppSidebarGroup[];
  link: ElementType;
  /** In the sidebar, not in the drawer. */
  folds?: boolean;
  folded?: boolean;
}) {
  const id = useId();

  return groups.map(({ label, items }, index) => {
    if (items.length === 0) return null;
    return (
      <div key={index} className={cn(!folds && index > 0 && "mt-4")}>
        {label && (
          <p
            id={`${id}-${index}`}
            className="relative flex h-9 items-end px-3.5 pb-1.5 text-sm text-muted-foreground"
          >
            <span className={folds ? foldedAway : undefined}>{label}</span>
            {folds && (
              <span
                aria-hidden
                className="absolute inset-x-2 bottom-3 hidden border-t border-border group-data-[folded=true]/app:block"
              />
            )}
          </p>
        )}
        <ul
          aria-labelledby={label && `${id}-${index}`}
          className="grid gap-0.5"
        >
          {items.map((item) => {
            const { count = 0 } = item;
            const link = (
              <Link
                href={item.href}
                aria-current={item.current ? "page" : undefined}
                data-close={folds ? undefined : ""}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3.5 font-medium",
                  folds ? "h-10 text-sm" : "h-11 text-base",
                  item.current
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-foreground hover:bg-accent/60",
                  press,
                )}
              >
                <span aria-hidden className="shrink-0 [&_svg]:size-5">
                  {item.icon}
                </span>
                <span className={folds ? foldedAway : "min-w-0 truncate"}>
                  {item.label}
                </span>
                {count > 0 && (
                  <span
                    className={cn(
                      "ms-auto shrink-0 font-semibold tabular-nums",
                      folds &&
                        "group-data-[folded=true]/app:absolute group-data-[folded=true]/app:end-0.5 group-data-[folded=true]/app:top-0 group-data-[folded=true]/app:min-w-4 group-data-[folded=true]/app:rounded-full group-data-[folded=true]/app:bg-primary group-data-[folded=true]/app:px-1 group-data-[folded=true]/app:text-center group-data-[folded=true]/app:text-xs group-data-[folded=true]/app:text-primary-foreground",
                    )}
                  >
                    {count > 99 ? "99+" : count}
                    {item.countLabel && (
                      <span className="sr-only"> {item.countLabel}</span>
                    )}
                  </span>
                )}
              </Link>
            );
            return (
              <li key={item.href} className="min-w-0">
                {folds && folded ? (
                  <Tooltip content={item.label} side="right" delay={200}>
                    {link}
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  });
}
