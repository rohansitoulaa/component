"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export type CommandMenuItem = {
  /** Different for each one, and the same on every visit. */
  id: string;
  /** What people read and search. */
  label: string;
  /** The heading it stands under before anyone types, such as "Go to". */
  group?: string;
  /** Other words that find it. */
  keywords?: readonly string[];
  /** A small decorative icon in front. */
  icon?: ReactNode;
  /** Shown at the end, such as "G then O". It doesn't listen for the keys. */
  shortcut?: string;
  /** Shown at the end of one that `findItems` found, such as who wrote it. */
  detail?: ReactNode;
  /** Makes it a link. */
  href?: string;
  /** Called when it is picked, once the menu has closed. */
  onSelect?: () => void;
};

export interface CommandMenuProps extends Omit<
  ComponentProps<"dialog">,
  "children" | "open" | "onClose" | "onCancel"
> {
  /** Everything it can do or open. */
  items: readonly CommandMenuItem[];
  /** A button that opens it too, for people who don't know the keys. */
  trigger?: ReactElement<ComponentProps<"button">>;
  /** The letter that opens it together with Ctrl, or Cmd on a Mac. Null turns that off. */
  hotkey?: string | null;
  /** What screen readers call it. */
  label?: string;
  /** Shown in the field until someone types. */
  placeholder?: string;
  /** How many of the last picks come first. 0 leaves them out. */
  recent?: number;
  /** Keeps the last picks in the browser under this name, for the next visit. */
  recentKey?: string;
  /** The heading above the last picks. */
  recentLabel?: string;
  /** Where a search over everything leads, for what isn't among the items. It gets a last line of its own. */
  getSearchHref?: (query: string) => string;
  /** The same without an address, for words that shouldn't stand in one. `getSearchHref` goes first. */
  onSearch?: (query: string) => void;
  /** What that line says. */
  getSearchLabel?: (query: string) => string;
  /** Shown when nothing matches. */
  getEmptyText?: (query: string) => ReactNode;
  /**
   * Looks for more on a server while somebody types, from two letters on. They
   * stand under the others, by their `group`. An answer to words that have
   * changed since is thrown away. What it finds is never kept among the last
   * picks, because it can be a name.
   */
  findItems?: (
    query: string,
    signal: AbortSignal,
  ) => Promise<readonly CommandMenuItem[]>;
  /** How long it waits after the last letter, in milliseconds. */
  findDelay?: number;
  /** Shown until the first answer is there. */
  findingText?: ReactNode;
  /** Shown when `findItems` threw. */
  findFailedText?: ReactNode;
  /** What screen readers hear as the list changes. */
  getCountText?: (count: number) => string;
  /** How long it takes to arrive after a click, in milliseconds. The keys open it at once. */
  speed?: number;
  /** Open or closed, when the parent keeps the state. */
  open?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** Styles the panel. The rest of the props go to the `<dialog>` around it. */
  className?: string;
}

export function CommandMenu({
  items,
  trigger,
  hotkey = "k",
  label = "Search and commands",
  placeholder = "Type to search",
  recent = 3,
  recentKey,
  recentLabel = "Recent",
  getSearchHref,
  onSearch,
  getSearchLabel = (query) => `Search for “${query}”`,
  getEmptyText = (query) => `Nothing called “${query}”.`,
  findItems,
  findDelay = 200,
  findingText = "Looking",
  findFailedText = "The search didn’t get through.",
  getCountText = (count) => `${count} ${count === 1 ? "result" : "results"}`,
  speed = 150,
  open: givenOpen,
  onOpenChange,
  linkComponent: Link = "a",
  className,
  style,
  id,
  ref,
  ...props
}: CommandMenuProps) {
  const ownId = useId();
  const dialogId = id ?? ownId;
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  /** The one the arrows or the mouse are on. Without one it is the first. By
      its id, because more can come in above it. */
  const [active, setActive] = useState<string>();
  /** What `findItems` said last, and to which words. */
  const [there, setThere] = useState<{
    to: string;
    items: readonly CommandMenuItem[];
    hasFailed?: boolean;
  }>();
  const [picked, setPicked] = useState<readonly string[]>([]);
  const { dialog, open, change, events } = useModal({
    open: givenOpen,
    onOpenChange,
    onShow() {
      setQuery("");
      setActive(undefined);
      setThere(undefined);
      if (recentKey) setPicked(readPicked(recentKey));
      list.current?.scrollTo(0, 0);
      input.current?.focus({ preventScroll: true });
    },
  });
  useImperativeHandle(ref, () => dialog.current as HTMLDialogElement, [dialog]);

  const onHotkey = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (!hotkey || event.defaultPrevented || event.repeat) return;
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
      return;
    }
    if (event.key.toLowerCase() !== hotkey.toLowerCase()) return;
    event.preventDefault();
    change(!open);
  });
  useEffect(() => {
    const listen = (event: globalThis.KeyboardEvent) => onHotkey(event);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const words = query.trim();
  const isSearch = words !== "";
  const isAsked = findItems !== undefined && words.length > 1;
  const ask = useEffectEvent(
    async (signal: AbortSignal) => (await findItems?.(words, signal)) ?? [],
  );
  useEffect(() => {
    if (!open || !isAsked) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      let answer;
      try {
        answer = { to: words, items: await ask(signal) };
      } catch {
        answer = { to: words, items: [], hasFailed: true };
      }
      // Other words are in the field by now.
      if (!signal.aborted) setThere(answer);
    }, findDelay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, isAsked, words, findDelay]);
  /** Those of before stay until the next ones are there, so nothing flickers. */
  const foundThere = isAsked ? (there?.items ?? []) : [];
  const isFinding = isAsked && there?.to !== words;
  const hasFailed = isAsked && !isFinding && there?.hasFailed === true;
  const found = isSearch ? find(items, query) : [];
  const count = found.length + foundThere.length;
  const searchAll = isSearch &&
    (getSearchHref || onSearch) && {
      id: `${ownId}-search`,
      label: getSearchLabel(words),
      href: getSearchHref?.(words),
      onSelect: getSearchHref ? undefined : () => onSearch?.(words),
    };
  const groups: Group[] = isSearch
    ? [
        { items: found },
        ...getGroups(foundThere, [], ""),
        ...(searchAll ? [{ items: [searchAll] }] : []),
      ]
    : getGroups(items, picked.slice(0, recent), recentLabel);
  const shown = groups.flatMap((group) => group.items);
  const current = Math.max(
    shown.findIndex(({ id }) => id === active),
    0,
  );

  function pick(item: CommandMenuItem) {
    if (item === searchAll) {
      flushSync(() => change(false));
      searchAll.onSelect?.();
      return;
    }
    if (items.includes(item)) {
      const next = [item.id, ...picked.filter((each) => each !== item.id)];
      // More than are shown, in case one of them is gone next time.
      const kept = next.slice(0, 10);
      setPicked(kept);
      if (recentKey) savePicked(recentKey, kept);
    }
    // Closed first, so that the action can move the focus or open something.
    flushSync(() => change(false));
    item.onSelect?.();
  }

  function getOption(index: number) {
    return document.getElementById(`${ownId}-${index}`);
  }

  function onKeyDown(event: KeyboardEvent) {
    // Enter also ends a word in Japanese and Chinese.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      getOption(current)?.click();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || shown.length === 0) return;
    event.preventDefault();
    const next = (current + step + shown.length) % shown.length;
    setActive(shown[next].id);
    if (next === 0) list.current?.scrollTo(0, 0);
    else getOption(next)?.scrollIntoView({ block: "nearest" });
  }

  const starts = groups.map((_, index) =>
    groups.slice(0, index).reduce((sum, group) => sum + group.items.length, 0),
  );

  return (
    <>
      {trigger && (
        <Trigger
          element={trigger}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => change(true)}
        />
      )}
      <dialog
        {...props}
        {...events}
        ref={dialog}
        id={dialogId}
        aria-label={label}
        style={
          {
            "--command-in": `${speed}ms`,
            "--command-out": `${Math.round(speed * 0.7)}ms`,
            ...style,
          } as CSSProperties
        }
        className="pointer-events-none fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none items-start justify-items-center overflow-clip bg-transparent p-2 text-left text-base font-normal whitespace-normal text-popover-foreground transition-[display,overlay] transition-discrete duration-(--command-out) backdrop:bg-transparent open:pointer-events-auto open:grid open:duration-(--command-in) data-instant:transition-none motion-reduce:duration-150! sm:pt-[14dvh]"
      >
        {/* Always a dark layer. The class is for projects that set the mode
            with one. */}
        <div
          aria-hidden
          onClick={() => change(false)}
          className="dark absolute inset-0 touch-none bg-background/70 opacity-0 transition-opacity duration-(--command-out) ease-(--ease) [color-scheme:dark] motion-reduce:duration-150! [[data-instant]>&]:transition-none [[open]>&]:opacity-100 [[open]>&]:duration-(--command-in) starting:[[open]>&]:opacity-0"
        />
        <div
          className={cn(
            // On a phone the keyboard takes the lower half.
            "relative flex max-h-[min(27rem,55dvh)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-popover opacity-0 shadow-base transition-[opacity,scale] duration-(--command-out) ease-(--ease) motion-safe:scale-[0.97] motion-reduce:transition-opacity motion-reduce:duration-150! sm:max-h-[min(27rem,72dvh)] [[data-instant]>&]:transition-none [[open]>&]:scale-none [[open]>&]:opacity-100 [[open]>&]:duration-(--command-in) starting:[[open]>&]:opacity-0 motion-safe:starting:[[open]>&]:scale-[0.97]",
            className,
          )}
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-input pl-4 transition-colors duration-(--duration) ease-(--ease) focus-within:border-foreground motion-reduce:duration-150">
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="size-5 shrink-0 text-muted-foreground"
            >
              <path d="M13.2 13.2 17 17M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12Z" />
            </svg>
            <input
              ref={input}
              id={`${ownId}-input`}
              type="text"
              role="combobox"
              aria-label={label}
              aria-expanded
              aria-autocomplete="list"
              aria-controls={`${ownId}-list`}
              aria-activedescendant={
                shown.length > 0 ? `${ownId}-${current}` : undefined
              }
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={placeholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(undefined);
                list.current?.scrollTo(0, 0);
              }}
              onKeyDown={onKeyDown}
              className="h-13 min-w-0 grow bg-transparent pr-4 text-base text-popover-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div
            ref={list}
            id={`${ownId}-list`}
            role="listbox"
            aria-label={label}
            tabIndex={-1}
            // A press on it leaves the focus in the field.
            onMouseDown={(event) => event.preventDefault()}
            className="min-h-0 scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none empty:hidden"
          >
            {groups.map((group, at) =>
              group.items.length === 0 ? null : (
                <div
                  key={group.name ?? at}
                  role="group"
                  aria-label={group.name}
                  className="not-first:mt-2"
                >
                  {group.name && (
                    <div
                      aria-hidden
                      className="px-2.5 pt-1.5 pb-1 text-sm text-muted-foreground"
                    >
                      {group.name}
                    </div>
                  )}
                  {group.items.map((item, index) => {
                    const place = starts[at] + index;
                    const Tag = item.href === undefined ? "div" : Link;
                    return (
                      <Tag
                        key={item.id}
                        id={`${ownId}-${place}`}
                        {...(item.href !== undefined && { href: item.href })}
                        role="option"
                        tabIndex={-1}
                        aria-selected={place === current}
                        onClick={() => pick(item)}
                        // Only when the mouse moves, not when the list does.
                        onPointerMove={() => {
                          if (place !== current) setActive(item.id);
                        }}
                        className="flex min-h-10 cursor-pointer touch-manipulation items-center gap-2.5 rounded-lg px-2.5 py-1.5 leading-6 outline-none select-none [-webkit-tap-highlight-color:transparent] aria-selected:bg-foreground/10 pointer-coarse:min-h-11 forced-colors:aria-selected:outline-2"
                      >
                        {item.icon && (
                          <span
                            aria-hidden
                            className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-5"
                          >
                            {item.icon}
                          </span>
                        )}
                        <span className="min-w-0 grow wrap-anywhere">
                          {item.label}
                        </span>
                        {item.detail && (
                          <span className="max-w-2/5 shrink-0 truncate text-sm text-muted-foreground">
                            {item.detail}
                          </span>
                        )}
                        {isSearch && !group.name && item.group && (
                          <span className="shrink-0 text-sm whitespace-nowrap text-muted-foreground max-sm:hidden">
                            {item.group}
                          </span>
                        )}
                        {!isSearch && item.shortcut && (
                          <span className="shrink-0 text-sm whitespace-nowrap text-muted-foreground pointer-coarse:hidden">
                            {item.shortcut}
                          </span>
                        )}
                      </Tag>
                    );
                  })}
                </div>
              ),
            )}
            {(hasFailed || (isFinding && foundThere.length === 0)) && (
              <p className="px-2.5 py-1.5 text-sm text-pretty text-muted-foreground">
                {hasFailed ? findFailedText : findingText}
              </p>
            )}
          </div>
          {shown.length === 0 && !isFinding && !hasFailed && (
            <p className="px-4 py-6 text-pretty wrap-anywhere text-muted-foreground">
              {getEmptyText(words)}
            </p>
          )}
          <span role="status" className="sr-only">
            {open && hasFailed && findFailedText}
            {open && !isFinding && count > 0 && getCountText(count)}
            {open &&
              !isFinding &&
              !hasFailed &&
              (isSearch ? count : shown.length) === 0 &&
              getEmptyText(words)}
          </span>
        </div>
      </dialog>
    </>
  );
}

type Group = { name?: string; items: CommandMenuItem[] };

/** The last picks, and then every group in the order it first appears. */
function getGroups(
  items: readonly CommandMenuItem[],
  picked: readonly string[],
  recentLabel: string,
): Group[] {
  const last = picked.flatMap(
    (id) => items.find((item) => item.id === id) ?? [],
  );
  const names = [...new Set(items.map(({ group }) => group))];
  return [
    { name: recentLabel, items: last },
    ...names.map((name) => ({
      name,
      items: items.filter(
        (item) => item.group === name && !last.includes(item),
      ),
    })),
  ];
}

/** Without capitals and accents. */
function simplify(text: string) {
  return text.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}

/** The items that have every word of the query, the closest first. */
function find(items: readonly CommandMenuItem[], query: string) {
  const words = simplify(query).split(/\s+/).filter(Boolean);
  const scored = items.map((item) => {
    const label = simplify(item.label);
    const others = simplify(
      [item.group ?? "", ...(item.keywords ?? [])].join(" "),
    );
    let score = label.startsWith(words.join(" ")) ? 4 : 0;
    for (const word of words) {
      if (label.split(/\s+/).some((each) => each.startsWith(word))) score += 3;
      else if (others.split(/\s+/).some((each) => each.startsWith(word))) {
        score += 2;
      } else if (label.includes(word)) score += 1;
      else return { item, score: 0 };
    }
    return { item, score };
  });
  return scored
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

/** The browser may not let the page keep anything. Then it starts empty. */
function readPicked(key: string): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}
function savePicked(key: string, picked: readonly string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(picked));
  } catch {
    // It is still there until the page is closed.
  }
}

/** The given button, which does this too unless its own click says no. */
function Trigger({
  element,
  onClick,
  ...props
}: ComponentProps<"button"> & {
  element: ReactElement<ComponentProps<"button">>;
}) {
  if (!isValidElement(element)) return element;
  return cloneElement(element, {
    type: "button",
    ...props,
    onClick(event) {
      element.props.onClick?.(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      onClick?.(event);
    },
  });
}

/** Keeps a `<dialog>` and React's state the same, however either changes. */
function useModal({
  open: givenOpen,
  defaultOpen = false,
  onOpenChange,
  locked = false,
  getFinalFocus,
  onShow,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Escape and Back don't close it. */
  locked?: boolean;
  /** What gets the focus on closing, in place of what opened it. */
  getFinalFocus?: () => HTMLElement | null | undefined;
  /** Runs before it's drawn, with what opened it. */
  onShow: (opener: HTMLElement | null) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** The last press on the page: what it was on, and if it was a key. */
  const press = useRef({ on: null as Element | null, byKey: false });
  const opener = useRef<Element>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = givenOpen ?? ownOpen;
  /** Goes up when it may have to be shown again: the browser closed it, but the
      parent wants it open, or the dialog around it has opened. */
  const [round, setRound] = useState(0);

  function change(next: boolean) {
    if (next === open) return;
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    addEventListener(
      "pointerdown",
      ({ target }) => {
        press.current = { on: target as Element, byKey: false };
      },
      options,
    );
    addEventListener(
      "keydown",
      () => {
        press.current = { on: document.activeElement, byKey: true };
      },
      options,
    );
    return () => controller.abort();
  }, []);

  // Opened by the browser, before React was there.
  const adopt = useEffectEvent(() => {
    if (dialog.current?.open) change(true);
  });
  useEffect(() => adopt(), []);

  const show = useEffectEvent(onShow);
  const findFinalFocus = useEffectEvent(() => getFinalFocus?.());
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    // Inside a closed dialog nobody would see it, and it would still block the
    // page. So it waits for that one.
    const around = element.parentElement?.closest("dialog:not([open])");
    if (around) {
      const watcher = new MutationObserver(() => setRound((last) => last + 1));
      watcher.observe(around, { attributeFilter: ["open"] });
      return () => watcher.disconnect();
    }
    const { on, byKey } = press.current;
    // Caught on its way out, it still goes back to what opened it first.
    if (!on || !element.contains(on)) {
      const pressed = on?.closest(focusable);
      const isGone = pressed?.closest("dialog:not([open])");
      opener.current =
        (isGone ? null : pressed) ?? document.activeElement ?? document.body;
    }
    if (!element.open) {
      element.toggleAttribute("data-instant", byKey);
      element.showModal();
    }
    show(findVisible(opener.current));
    const unlock = lockPage();

    return () => {
      element.toggleAttribute("data-instant", press.current.byKey);
      // Out of sight, one inside it would still block the page. It goes first,
      // and tidies up after itself when it hears that it was closed.
      const inside = [...element.querySelectorAll("dialog")];
      for (const each of inside.reverse()) {
        if (each.matches(":modal")) each.close();
      }
      element.close();
      unlock();
      const focused = document.activeElement;
      const lost = !focused || focused === document.body;
      const target =
        findFinalFocus() ??
        (lost || element.contains(focused)
          ? findVisible(opener.current)
          : null);
      target?.focus({ preventScroll: true });
    };
  }, [open, round]);

  // Chrome before 134 lets a page say no to Escape only once in a row, so the
  // key never gets that far.
  useEffect(() => {
    if (!open || !locked) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      const on = (event.target as Element).closest("dialog, [popover]");
      // Something open inside it still closes with it.
      const inside = dialog.current?.querySelector(
        "dialog:modal, [popover=auto]:popover-open",
      );
      if ((!on || on === dialog.current) && !inside) event.preventDefault();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [open, locked]);

  // The browser's Back changes the page under it.
  const leave = useEffectEvent(() => change(false));
  useEffect(() => {
    if (!open) return;
    const onBack = () => leave();
    addEventListener("popstate", onBack);
    return () => removeEventListener("popstate", onBack);
  }, [open]);

  const events: ComponentProps<"dialog"> = {
    closedby: locked ? "none" : undefined,
    // Escape, or Back on Android. A file field inside sends one too.
    onCancel(event) {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      if (!locked) change(false);
    },
    onClose(event) {
      if (event.target !== event.currentTarget) return;
      if (!open || event.currentTarget.open) return;
      change(false);
      setRound(round + 1);
    },
  };

  return { dialog, open, change, events };
}

const focusable =
  "button, a[href], input, select, textarea, summary, [tabindex]";

/** Something in a closed menu gives way to the button of that menu. */
function findVisible(element: Element | null) {
  let found = element;
  while (found && !found.checkVisibility()) {
    const popup = CSS.escape(found.closest("[popover], dialog")?.id ?? "");
    found = popup
      ? document.querySelector(
          `[popovertarget="${popup}"], [commandfor="${popup}"]`,
        )
      : null;
  }
  return found as HTMLElement | null;
}

/** Keeps the page still. The count is on the page, so that popups of different
    kinds can be open at once. */
function lockPage() {
  const page = document.documentElement;
  const count = Number(page.dataset.popups ?? 0);
  if (count === 0) {
    // Leaves room for the scrollbar, so nothing moves sideways.
    const hasBar = innerWidth > page.clientWidth;
    if (hasBar && getComputedStyle(page).scrollbarGutter === "auto") {
      page.style.scrollbarGutter = "stable";
    }
    page.style.overflow = "hidden";
  }
  page.dataset.popups = String(count + 1);

  return () => {
    const left = Number(page.dataset.popups) - 1;
    if (left > 0) {
      page.dataset.popups = String(left);
      return;
    }
    delete page.dataset.popups;
    page.style.overflow = "";
    page.style.scrollbarGutter = "";
  };
}
