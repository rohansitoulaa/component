"use client";

import { Menu } from "@base-ui/react/menu";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type HeaderFloatingSection = {
  /** The id of the part on the page. */
  id: string;
  label: string;
};

export interface HeaderFloatingProps extends Omit<
  ComponentProps<"header">,
  "children"
> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** The parts of the page, from top to bottom. */
  sections: readonly HeaderFloatingSection[];
  /** The one thing to do. On a phone it moves into the list. */
  action?: { label: ReactNode; href: string };
  /** How far down the page the bar becomes small, in pixels. */
  shrinkAfter?: number;
  /** Shows the whole bar again after scrolling up 80 pixels. */
  expandOnScrollUp?: boolean;
  /** Which edge of the screen it stays at. */
  position?: "top" | "bottom";
  /** The name of the list, and what it says above the first part. */
  menuLabel?: string;
  /** What screen readers call the links. */
  navLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/* Whatever the keyboard or a link brings into view stops clear of the bar. */
const styles = `
:root:has([data-floating-bar="top"]) { scroll-padding-top: 6rem; }
:root:has([data-floating-bar="bottom"]) { scroll-padding-bottom: 6rem; }
`;

/** The bar is a full layer with its sides cut away, so no width ever changes. */
function getGround(
  compact: boolean,
  line: boolean,
  position: "top" | "bottom",
  inset: number,
) {
  if (!compact) {
    const edge = line ? `${inset}px` : "0px";
    return position === "top"
      ? `inset(0px 0px ${edge} 0px round 0px)`
      : `inset(${edge} 0px 0px 0px round 0px)`;
  }
  const near = `calc(1rem + ${inset}px)`;
  const far = `calc(100% - 4.5rem + ${inset}px)`;
  const side = `calc(50cqw - var(--half) + ${inset}px)`;
  const [top, bottom] = position === "top" ? [near, far] : [far, near];
  return `inset(${top} ${side} ${bottom} ${side} round calc(var(--radius) * 1.4 + ${6 - inset}px))`;
}

export function HeaderFloating({
  logo,
  homeHref = "/",
  sections,
  action,
  shrinkAfter = 40,
  expandOnScrollUp = true,
  position = "top",
  menuLabel = "Menu",
  navLabel = "Main",
  linkComponent: Link = "a",
  className,
  style,
  ...props
}: HeaderFloatingProps) {
  const root = useRef<HTMLElement>(null);
  const start = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  /** The same, for the scrolling. */
  const isOpen = useRef(false);
  const refresh = useRef<() => void>(undefined);

  const [compact, setCompact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string>();
  /** The links are too wide, so the bar keeps the list button. */
  const [crowded, setCrowded] = useState(false);
  const [size, setSize] = useState({ logo: 96, rest: 52, half: 240 });

  const ids = sections.map(({ id }) => id).join(" ");

  useEffect(() => {
    const bar = root.current;
    if (!bar) return;
    const controller = new AbortController();
    const { signal } = controller;
    let frame = 0;
    let pressed = false;
    let small = false;
    /** Where the scrolling last turned round. */
    let turn = 0;

    function update() {
      frame = 0;
      if (!bar) return;
      const parts = ids
        .split(" ")
        .map((id) => document.getElementById(id))
        .filter((part) => part !== null);
      const most = document.documentElement.scrollHeight - innerHeight;
      // Some browsers let the page be pulled past its ends.
      const y = Math.min(Math.max(scrollY, 0), Math.max(most, 0));
      const reading = parts.findLast(
        (part) => part.getBoundingClientRect().top <= innerHeight * 0.4,
      );
      // The last part may be too short to ever get that high.
      const atEnd = y > 0 && y >= most - 2;
      setCurrent((atEnd ? parts.at(-1) : reading)?.id);
      setScrolled(y > 0);

      // It waits while someone is using it, so nothing moves under a finger or
      // takes the focus away.
      if (pressed || isOpen.current || bar.querySelector(":focus-visible")) {
        return;
      }
      if (y <= shrinkAfter || parts.length === 0) {
        small = false;
        turn = 0;
      } else if (small) {
        turn = Math.max(turn, y);
        if (expandOnScrollUp && turn - y >= 80) {
          small = false;
          turn = y;
        }
      } else {
        turn = Math.min(turn, y);
        if (y - turn > Math.max(shrinkAfter, 8)) {
          small = true;
          turn = y;
        }
      }
      setCompact(small);
    }
    function schedule() {
      frame ||= requestAnimationFrame(update);
    }
    function release() {
      pressed = false;
      schedule();
    }

    refresh.current = schedule;
    schedule();
    addEventListener("scroll", schedule, { signal, passive: true });
    addEventListener("resize", schedule, { signal });
    addEventListener("pointerup", release, { signal });
    addEventListener("pointercancel", release, { signal });
    bar.addEventListener("pointerdown", () => (pressed = true), { signal });
    bar.addEventListener("focusout", schedule, { signal });
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
      refresh.current = undefined;
    };
  }, [ids, shrinkAfter, expandOnScrollUp]);

  useLayoutEffect(() => {
    // A mouse can leave the focus on something that is hidden now.
    const active = document.activeElement;
    if (compact && list.current?.contains(active)) {
      trigger.current?.focus({ preventScroll: true });
    } else if (active === trigger.current && !trigger.current?.offsetWidth) {
      start.current?.querySelector("a")?.focus({ preventScroll: true });
    }

    function measure() {
      const row = start.current?.parentElement;
      if (!row || !start.current || !list.current || !end.current) return;
      const logo = mark.current?.scrollWidth ?? 0;
      const actionWidth = button.current?.offsetWidth ?? 0;
      setCrowded(
        logo + 40 + list.current.offsetWidth + 24 + actionWidth >
          row.offsetWidth,
      );
      // The list button without its label, and the action beside it.
      const rest = 52 + (actionWidth && actionWidth + 8);
      // The label is only there while the bar is small. Its scroll width is
      // that of the longest one, written out.
      const label = compact ? name.current?.scrollWidth : undefined;
      setSize((last) => {
        const half =
          label === undefined
            ? last.half
            : Math.ceil((logo + rest + label + 50) / 2);
        return last.logo === logo && last.rest === rest && last.half === half
          ? last
          : { logo, rest, half };
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    for (const { current: part } of [root, start, list, end]) {
      if (part) observer.observe(part);
    }
    return () => observer.disconnect();
  }, [compact, crowded, sections]);

  function change(next: boolean) {
    setOpen(next);
    isOpen.current = next;
    if (!next) refresh.current?.();
  }

  // The browser's Back changes the page under it.
  useEffect(() => {
    if (!open) return;
    const close = () => change(false);
    addEventListener("popstate", close);
    return () => removeEventListener("popstate", close);
  }, [open]);

  const reading = sections.find(({ id }) => id === current)?.label;
  const shown = reading ?? menuLabel;
  const drop =
    position === "top"
      ? "calc(2.75rem - var(--height) / 2)"
      : "calc(var(--height) / 2 - 2.75rem)";
  const move =
    "transition-[translate] duration-300 ease-(--ease) motion-reduce:transition-none";

  return (
    <>
      <style href="header-floating" precedence="component">
        {styles}
      </style>
      <header
        {...props}
        ref={root}
        data-floating-bar={position}
        data-compact={compact || undefined}
        className={cn(
          "[container-type:inline-size] pointer-events-none z-40 h-(--height) w-full text-foreground [--height:4.5rem] [--nudge:0.75rem] md:[--nudge:0px] [--side:1rem] md:[--side:2rem] lg:[--height:5rem] xl:[--side:5rem]",
          position === "top"
            ? "sticky top-0"
            : "fixed inset-x-0 bottom-[env(safe-area-inset-bottom,0px)]",
          className,
        )}
        style={style}
      >
        <div
          className="relative h-full"
          style={
            {
              "--room": "min(50cqw - var(--side), 40rem)",
              "--natural": `${size.half}px`,
              "--half": "min(var(--natural), var(--room))",
              "--logo": `${size.logo}px`,
              "--rest": `${size.rest}px`,
            } as CSSProperties
          }
        >
          {/* The edge is a second layer behind the ground, a pixel larger. */}
          {[0, 1].map((inset) => (
            <div
              key={inset}
              aria-hidden
              className={cn(
                "pointer-events-auto absolute inset-0 transition-[clip-path,background-color] duration-300 ease-(--ease) motion-reduce:transition-[background-color] motion-reduce:duration-150",
                inset === 0
                  ? "bg-border"
                  : compact
                    ? "bg-popover"
                    : "bg-background",
              )}
              style={{
                clipPath: getGround(
                  compact,
                  scrolled || position === "bottom",
                  position,
                  inset,
                ),
              }}
            />
          ))}

          <div className="relative mx-auto flex h-full w-[calc(var(--room)*2)] items-center justify-between">
            <div
              ref={start}
              className={cn("pointer-events-auto shrink-0", move)}
              style={{
                translate: compact
                  ? `calc(var(--room) - var(--half) + 1.25rem) ${drop}`
                  : "0px 0px",
                maxWidth: compact
                  ? "calc(var(--half) * 2 - var(--rest) - 3.125rem)"
                  : "calc(100% - var(--rest) - 1rem)",
              }}
            >
              <Link
                href={homeHref}
                className={cn(
                  "flex min-h-11 items-center rounded-md text-xl leading-tight font-bold tracking-[-0.02em]",
                  focusRing,
                )}
              >
                <span ref={mark} className="truncate">
                  {logo}
                </span>
              </Link>
            </div>

            <nav
              aria-label={navLabel}
              className={cn(
                "ml-8 hidden min-w-0 flex-1 overflow-x-clip transition-[opacity,visibility] duration-150 ease-(--ease) motion-reduce:duration-150 lg:flex",
                (compact || crowded) && "invisible opacity-0",
              )}
            >
              <ul ref={list} className="flex w-max shrink-0 pl-2">
                {sections.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      aria-current={id === current ? "true" : undefined}
                      className={cn(
                        "flex h-10 items-center rounded-lg px-3 text-base whitespace-nowrap decoration-primary decoration-2 underline-offset-8 transition-colors duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground motion-reduce:duration-150",
                        !(compact || crowded) && "pointer-events-auto",
                        id === current && "underline",
                        focusRing,
                      )}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div
              ref={end}
              className={cn(
                "pointer-events-auto flex min-w-0 items-center gap-2",
                move,
              )}
              style={{
                translate: compact
                  ? `calc(var(--half) - var(--room) - 0.375rem) ${drop}`
                  : "var(--nudge) 0px",
                maxWidth: compact
                  ? "max(var(--rest), calc(var(--half) * 2 - var(--logo) - 3.125rem))"
                  : undefined,
              }}
            >
              <Menu.Root modal={false} open={open} onOpenChange={change}>
                <Menu.Trigger
                  ref={trigger}
                  aria-label={reading ? `${menuLabel}, ${reading}` : menuLabel}
                  className={cn(
                    "group flex h-11 min-w-11 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg px-3 text-base font-semibold transition-[background-color,opacity] duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground motion-reduce:duration-150 starting:opacity-0",
                    focusRing,
                    !compact && !crowded && "lg:hidden",
                    "noscript:hidden",
                  )}
                >
                  {/* Every label takes part, so the bar keeps one width. */}
                  <span
                    ref={name}
                    className={cn(
                      "grid min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden text-left *:col-start-1 *:row-start-1",
                      !compact && "hidden",
                    )}
                  >
                    <span className="truncate">{shown}</span>
                    {[menuLabel, ...sections.map(({ label }) => label)].map(
                      (label, index) => (
                        <span
                          key={index}
                          aria-hidden
                          className="invisible h-0 w-max whitespace-nowrap"
                        >
                          {label}
                        </span>
                      ),
                    )}
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    className="size-5 shrink-0 *:origin-center *:transition-[translate,rotate] *:duration-(--duration) *:ease-(--ease) motion-reduce:*:transition-none"
                  >
                    <path
                      d="M3 10h14"
                      className="-translate-y-[3px] group-data-popup-open:translate-y-0 group-data-popup-open:rotate-45"
                    />
                    <path
                      d="M3 10h14"
                      className="translate-y-[3px] group-data-popup-open:translate-y-0 group-data-popup-open:-rotate-45"
                    />
                  </svg>
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner
                    align={compact ? "center" : "end"}
                    side={position === "top" ? "bottom" : "top"}
                    sideOffset={14}
                    collisionPadding={16}
                    className="z-50 outline-none"
                  >
                    <Menu.Popup className="max-h-(--available-height) w-64 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-base outline-none transition-[scale,opacity] duration-150 ease-(--ease) data-instant:transition-none motion-safe:data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 motion-safe:data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150">
                      {sections.map(({ id, label }) => (
                        <Menu.LinkItem
                          key={id}
                          href={`#${id}`}
                          closeOnClick
                          aria-current={id === current ? "true" : undefined}
                          className={cn(
                            "flex min-h-11 items-center rounded-lg px-3 py-2 text-base wrap-anywhere outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
                            id === current && "font-semibold",
                          )}
                        >
                          {label}
                        </Menu.LinkItem>
                      ))}
                      {action && (
                        <Menu.LinkItem
                          render={<Link href={action.href} />}
                          closeOnClick
                          className={getButtonClass({
                            size: "lg",
                            className:
                              "mt-1.5 w-full px-4 outline-offset-2 data-highlighted:outline-2 data-highlighted:outline-ring md:hidden",
                          })}
                        >
                          {action.label}
                        </Menu.LinkItem>
                      )}
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
              {action && (
                <span ref={button} className="hidden shrink-0 md:block">
                  <Link
                    href={action.href}
                    className={getButtonClass({ className: "h-11" })}
                  >
                    {action.label}
                  </Link>
                </span>
              )}
            </div>
          </div>
        </div>
      </header>
      <noscript>
        {/* The list opens with a script, so here are its links. */}
        <nav
          aria-label={navLabel}
          className="flex flex-wrap items-center gap-x-6 bg-background px-4 pb-4 text-foreground md:px-8 lg:hidden"
        >
          {sections.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(
                "flex min-h-11 items-center rounded-sm text-base wrap-anywhere underline-offset-4 hover:underline",
                focusRing,
              )}
            >
              {label}
            </a>
          ))}
          {action && (
            <Link
              href={action.href}
              className={getButtonClass({ className: "h-11 md:hidden" })}
            >
              {action.label}
            </Link>
          )}
        </nav>
      </noscript>
    </>
  );
}
