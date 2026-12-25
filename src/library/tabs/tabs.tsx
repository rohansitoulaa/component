"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How wide the edge fades out when there are more tabs that way, in pixels. */
const fade = 28;

export type Tab = {
  value: string;
  /** A word or two. */
  label: ReactNode;
  /** What shows while it is chosen. */
  content: ReactNode;
  /** The address that opens this tab, such as "?tab=notes". Makes it a link. */
  href?: string;
  disabled?: boolean;
};

export interface TabsProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> {
  /** Names the row of tabs for screen readers. It isn't shown. */
  label: string;
  /** The tabs, in order. */
  tabs: readonly Tab[];
  /** The chosen tab, when the parent keeps it. */
  value?: string;
  /** The tab it starts with. The first one, if left out. */
  defaultValue?: string;
  /** Called with the new tab. Write it to the address here, to keep it there. */
  onValueChange?: (value: string) => void;
  /** A line under the chosen tab, or a filled shape behind it. */
  look?: "line" | "pill";
  /** How long the marker takes to get there, in milliseconds. */
  speed?: number;
  /** Styles the outer element. */
  className?: string;
}

const looks = {
  line: {
    row: "border-b border-border",
    list: "gap-1",
    tab: "after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary aria-selected:text-foreground",
    marker: "bottom-0 h-0.5 bg-primary",
  },
  pill: {
    row: "",
    list: "gap-1",
    tab: "after:inset-0 after:rounded-lg after:bg-secondary aria-selected:text-secondary-foreground",
    marker: "inset-y-0 bg-secondary",
  },
};

export function Tabs({
  label,
  tabs,
  value,
  defaultValue,
  onValueChange,
  look = "line",
  speed = 220,
  className,
  style,
  ref,
  ...props
}: TabsProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(defaultValue);
  /** Whether the last change came from a key. Then nothing moves. */
  const [byKey, setByKey] = useState(true);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  const usable = tabs.filter((tab) => !tab.disabled);
  // One that was taken away gives its place to the first.
  const chosen =
    value ??
    (tabs.some((tab) => tab.value === own) ? own : usable[0]?.value) ??
    "";
  const order = tabs.map((tab) => tab.value).join("\n");
  const isKnown = tabs.some((tab) => tab.value === chosen);
  const linked = usable.every((tab) => tab.href !== undefined);

  function choose(next: string, key: boolean) {
    if (next === chosen) return;
    setByKey(key);
    setOwn(next);
    onValueChange?.(next);
  }

  /** Puts the marker on the chosen tab. */
  const place = useEffectEvent((move: boolean) => {
    const row = strip.current;
    const shape = marker.current;
    if (!row || !shape) return;
    const tab = row.querySelector<HTMLElement>("[aria-selected=true]");
    shape.toggleAttribute("data-still", !move);
    shape.style.opacity = tab ? "1" : "0";
    row.dataset.ready = "";
    showEdges(row);
    if (!tab) return;
    // Cut out of a shape as wide as the row, so its size can change without
    // the page being laid out again.
    const end = shape.offsetWidth - tab.offsetLeft - tab.offsetWidth;
    shape.style.clipPath = `inset(0 ${end}px 0 ${tab.offsetLeft}px round ${look === "pill" ? "var(--radius)" : "1px"})`;
    // Only the row scrolls, and never the page.
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2,
      behavior: move && !calm ? "smooth" : "instant",
    });
  });

  useLayoutEffect(() => place(!byKey), [chosen, byKey]);
  useLayoutEffect(() => place(false), [look, order]);
  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    // Its first call comes by itself, and would stop a marker on its way.
    const measure = () =>
      [row, ...row.querySelectorAll<HTMLElement>("[role=tab]")]
        .map((each) => each.offsetWidth)
        .join();
    let sizes = measure();
    const observer = new ResizeObserver(() => {
      const next = measure();
      if (sizes !== next) place(false);
      sizes = next;
    });
    observer.observe(row);
    for (const tab of row.querySelectorAll("[role=tab]")) observer.observe(tab);
    return () => observer.disconnect();
  }, [order]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      return;
    }
    const all = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        "[role=tab]:not([aria-disabled=true])",
      ),
    ];
    const at = all.indexOf(event.target as HTMLElement);
    if (at === -1) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = rtl ? -1 : 1;
    const next = {
      ArrowRight: all.at((at + step) % all.length),
      ArrowLeft: all.at((at - step) % all.length),
      Home: all[0],
      End: all.at(-1),
      // A link only listens to Enter.
      " ": all[at],
    }[event.key];
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    choose(next.dataset.value ?? "", true);
  }

  if (tabs.length === 0) return null;

  return (
    <div
      {...props}
      ref={root}
      style={{ "--tabs": `${speed}ms`, ...style } as CSSProperties}
      className={cn("w-full min-w-0 text-left", className)}
    >
      <div className={cn(looks[look].row, !linked && "noscript:hidden")}>
        <div
          ref={strip}
          onScroll={(event) => showEdges(event.currentTarget)}
          className="group/tabs relative -mb-px [scrollbar-width:none] overflow-x-auto overflow-y-hidden overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,#000_var(--more-left,0px),#000_calc(100%-var(--more-right,0px)),transparent)] [&::-webkit-scrollbar]:hidden"
        >
          <div
            role="tablist"
            aria-label={label}
            onKeyDown={onKeyDown}
            className={cn(
              "relative isolate flex w-max min-w-full",
              looks[look].list,
            )}
          >
            {tabs.map((tab, index) => {
              const selected = tab.value === chosen;
              const isLink = tab.href !== undefined && !tab.disabled;
              const Tag = isLink ? "a" : "button";
              return (
                <Tag
                  key={tab.value}
                  {...(isLink ? { href: tab.href } : { type: "button" })}
                  role="tab"
                  id={`${id}-tab-${index}`}
                  data-value={tab.value}
                  aria-selected={selected}
                  aria-controls={`${id}-panel-${index}`}
                  aria-disabled={tab.disabled || undefined}
                  tabIndex={
                    selected || (!isKnown && tab === usable[0]) ? 0 : -1
                  }
                  onClick={(event: React.MouseEvent) => {
                    // A new window is up to the browser.
                    if (event.ctrlKey || event.metaKey || event.shiftKey) {
                      return;
                    }
                    event.preventDefault();
                    if (!tab.disabled) choose(tab.value, event.detail === 0);
                  }}
                  className={cn(
                    "relative inline-flex min-h-10 shrink-0 cursor-pointer touch-manipulation items-center gap-2 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] after:absolute after:-z-10 after:opacity-0 after:transition-opacity after:duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring active:text-foreground aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-50 aria-selected:after:opacity-100 motion-safe:group-data-ready/tabs:after:hidden motion-reduce:duration-150 pointer-coarse:min-h-11 forced-colors:after:bg-[Highlight] [&_svg]:size-4 [&_svg]:shrink-0",
                    looks[look].tab,
                  )}
                >
                  {tab.label}
                </Tag>
              );
            })}
            {/* Until it has been placed, and with reduced motion, each tab
                shows its own. */}
            <span
              ref={marker}
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-x-0 -z-10 hidden transition-[clip-path] duration-(--tabs) ease-(--ease) data-still:transition-none motion-safe:group-data-ready/tabs:block forced-colors:bg-[Highlight]",
                looks[look].marker,
              )}
            />
          </div>
        </div>
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.value}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          tabIndex={0}
          className={cn(
            "rounded-lg pt-5 wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
            tab.value !== chosen && "hidden",
            tab.value !== chosen && !linked && "noscript:block",
            !byKey &&
              "transition-opacity duration-150 ease-(--ease) starting:opacity-0",
          )}
        >
          {!linked && (
            <p className="hidden pb-1 font-semibold noscript:block">
              {tab.label}
            </p>
          )}
          {tab.content}
        </div>
      ))}
    </div>
  );
}

/** Fades the edge that has more tabs behind it. */
function showEdges(row: HTMLElement) {
  const hidden = row.scrollWidth - row.clientWidth;
  const rtl = getComputedStyle(row).direction === "rtl";
  // Counted from the right, and below zero, where the text runs that way.
  const left = rtl ? hidden + row.scrollLeft : row.scrollLeft;
  row.style.setProperty("--more-left", left > 1 ? `${fade}px` : "0px");
  row.style.setProperty(
    "--more-right",
    hidden - left > 1 ? `${fade}px` : "0px",
  );
}
