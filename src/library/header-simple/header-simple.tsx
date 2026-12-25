"use client";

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
import { CopyButton } from "@/library/copy-button/copy-button";
import { IconButton } from "@/library/icon-button/icon-button";

export type HeaderSimpleLink = {
  label: ReactNode;
  href: string;
  /** The page the reader is on. */
  current?: boolean;
};

export type HeaderSimplePhone = {
  /** The number as people read it. */
  label: string;
  /** Such as `tel:+15415550142`. */
  href: string;
};

export interface HeaderSimpleProps extends ComponentProps<"header"> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** The pages, four or five at most. When they don't fit they move into the menu. */
  links: readonly HeaderSimpleLink[];
  /** The number to ring. It is the one main button. */
  phone: HeaderSimplePhone;
  /** Whether anyone will answer, in words: "Open until 5" or "Back at 7 tomorrow". */
  hoursLabel?: ReactNode;
  /** Stays at the top while the page scrolls. */
  sticky?: boolean;
  /** Links begin on the fifth of twelve columns, or end next to the number. */
  linksAlign?: "start" | "end";
  /** On the phone button where the number has no room. */
  callLabel?: string;
  /** What the copy button is called. */
  copyLabel?: string;
  /** What the menu button is called. */
  menuLabel?: string;
  /** What screen readers call the list of links. */
  navLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** The width of the menu button and the gap beside it on a wide screen. */
const menuButtonRoom = 48;

const subscribeToNothing = () => () => {};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function HeaderSimple({
  logo,
  homeHref = "/",
  links,
  phone,
  hoursLabel,
  sticky = true,
  linksAlign = "start",
  callLabel = "Call",
  copyLabel = "Copy the number",
  menuLabel = "Menu",
  navLabel = "Main",
  linkComponent: Link = "a",
  className,
  ...props
}: HeaderSimpleProps) {
  const [menu, setMenu] = useState({ open: false, instant: false });
  /** The links are too wide for the bar, so it keeps the menu button. */
  const [crowded, setCrowded] = useState(false);
  const [stuck, setStuck] = useState(false);
  const top = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!top.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const [box, row] = [nav.current, list.current];
    if (!box || !row) return;
    function fit() {
      if (!box || !row) return;
      // Not displayed on a phone, where the menu is always there.
      setCrowded(
        // The menu button gives its own room back when it goes.
        (was) => row.offsetWidth > box.clientWidth + (was ? menuButtonRoom : 0),
      );
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menu.open) return;
    const controller = new AbortController();
    const { signal } = controller;
    const close = (instant: boolean) => setMenu({ open: false, instant });

    function leave() {
      if (bar.current?.contains(document.activeElement)) {
        button.current?.focus();
      }
      close(true);
    }

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") leave();
      },
      { signal },
    );
    // The browser's Back changes the page under it.
    addEventListener("popstate", leave, { signal });
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!bar.current?.contains(event.target as Node)) close(false);
      },
      { signal },
    );
    // A turned tablet can have room for the links again.
    const observer = new ResizeObserver(() => {
      if (button.current?.offsetWidth) return;
      if (panel.current?.contains(document.activeElement)) {
        list.current?.querySelector("a")?.focus();
      }
      close(true);
    });
    if (bar.current) observer.observe(bar.current);
    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, [menu.open]);

  const wide = !crowded;

  return (
    <>
      <span
        ref={top}
        aria-hidden
        className="pointer-events-none absolute h-px w-px"
      />
      <header
        {...props}
        ref={bar}
        data-stuck={(sticky && stuck) || undefined}
        onBlur={(event) => {
          props.onBlur?.(event);
          const next = event.relatedTarget;
          if (menu.open && next && !event.currentTarget.contains(next)) {
            setMenu({ open: false, instant: true });
          }
        }}
        className={cn(
          "z-40 w-full border-b border-transparent bg-background px-4 text-foreground transition-[border-color] duration-(--duration) ease-(--ease) motion-reduce:transition-none md:px-8 xl:px-20",
          // Without scripts the links are always out, which is a lot to keep.
          sticky ? "sticky top-0 noscript:relative" : "relative",
          (stuck && sticky) || menu.open ? "border-border" : "",
          className,
        )}
      >
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-3 md:gap-4 lg:grid lg:min-h-20 lg:grid-cols-12 lg:gap-6 xl:gap-8">
          <div className="mr-auto min-w-0 py-2 lg:col-span-4 lg:mr-0">
            <Link
              href={homeHref}
              className={cn(
                "inline-flex min-h-11 max-w-full items-center rounded-md text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere",
                focusRing,
              )}
            >
              {logo}
            </Link>
          </div>

          <div className="flex min-w-0 shrink-0 items-center gap-2 md:gap-4 lg:col-span-8 lg:shrink">
            <nav
              ref={nav}
              aria-label={navLabel}
              className={cn(
                // Cut only when crowded, with room for the focus ring.
                "-m-1 hidden min-w-0 grow overflow-clip p-1 lg:flex",
                linksAlign === "end" && "justify-end",
                !wide && "invisible h-0 p-0",
                "noscript:overflow-visible",
              )}
            >
              <ul
                ref={list}
                className="flex w-max shrink-0 gap-1 noscript:shrink noscript:flex-wrap lg:-ml-2 xl:-ml-3 xl:gap-2"
              >
                {links.map(({ label, href, current }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center rounded-lg px-2 text-base whitespace-nowrap transition-colors xl:px-3 duration-(--duration) ease-(--ease) motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground",
                        focusRing,
                        current && "font-semibold",
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {hoursLabel && (
              <p className="hidden text-sm whitespace-nowrap text-muted-foreground md:block">
                {hoursLabel}
              </p>
            )}

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={phone.href}
                className={getButtonClass({
                  className: "h-11 shrink-0 tabular-nums lg:h-10",
                })}
              >
                <span className="md:hidden">
                  {callLabel}
                  <span className="sr-only"> {phone.label}</span>
                </span>
                <span className="max-md:hidden">{phone.label}</span>
              </a>
              {/* A mouse means a computer, where a click can't ring. The label
                  is for screen readers, the tick says it to everyone else. */}
              <span className="hidden lg:pointer-fine:contents">
                <CopyButton
                  value={phone.label}
                  title={copyLabel}
                  className="w-10 px-0 [&>span:last-child]:sr-only"
                >
                  {copyLabel}
                </CopyButton>
              </span>
              <IconButton
                ref={button}
                label={menuLabel}
                variant="outline"
                aria-expanded={menu.open}
                aria-controls={menuId}
                onClick={(event) =>
                  setMenu({ open: !menu.open, instant: event.detail === 0 })
                }
                className={cn(
                  "size-11 lg:size-10 noscript:hidden",
                  wide && "lg:hidden",
                )}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="*:origin-center *:transition-[translate,rotate] *:duration-(--duration) *:ease-(--ease) motion-reduce:*:transition-none"
                >
                  <path
                    d="M3 10h14"
                    className={menu.open ? "rotate-45" : "-translate-y-[3px]"}
                  />
                  <path
                    d="M3 10h14"
                    className={menu.open ? "-rotate-45" : "translate-y-[3px]"}
                  />
                </svg>
              </IconButton>
            </div>
          </div>
        </div>

        <div
          ref={panel}
          id={menuId}
          inert={ready && !menu.open}
          className={cn(
            "absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-b border-border bg-background px-4 pb-4 transition-[opacity,translate,visibility] ease-(--ease) motion-reduce:translate-y-0 md:px-8 xl:px-20",
            wide && "lg:hidden",
            "noscript:visible noscript:static noscript:max-h-none noscript:translate-y-0 noscript:border-b-0 noscript:px-0 noscript:opacity-100",
            menu.open
              ? "duration-200"
              : "invisible -translate-y-2 opacity-0 duration-150",
            menu.instant && "duration-0",
          )}
        >
          <nav aria-label={navLabel} className="mx-auto max-w-7xl">
            <ul className="divide-y divide-border">
              {links.map(({ label, href, current }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setMenu({ open: false, instant: false })}
                    className={cn(
                      "-mx-2 flex min-h-12 items-center rounded-lg px-2 py-2 text-lg wrap-anywhere focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                      current && "font-semibold",
                    )}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {hoursLabel && (
              <p className="border-t border-border pt-4 text-base text-muted-foreground md:hidden">
                {hoursLabel}
              </p>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
