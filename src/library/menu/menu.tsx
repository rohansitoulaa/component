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
import { cn } from "@/lib/utils";

/** How long the mouse rests on an item before its submenu opens, and how long
    that stays while the mouse crosses other items on its way there. */
const openDelay = 80;
const closeDelay = 250;
/** Letters typed closer together than this are one word, in milliseconds. */
const typingPause = 500;

export type MenuItem = {
  label: ReactNode;
  /** Called when it is picked, after the menu has started to close. */
  onSelect?: () => void;
  /** Makes it a link. */
  href?: string;
  /** A small decorative icon in front. */
  icon?: ReactNode;
  /** Shown at the end, such as "Ctrl D". It doesn't listen for the keys. */
  shortcut?: string;
  /** It stays in the list but can't be picked. */
  disabled?: boolean;
  /** For what can't be taken back. */
  destructive?: boolean;
  /** Opens these next to it. One level only. */
  items?: readonly Omit<MenuItem, "items">[];
};

export type MenuGroup = {
  /** The items between two lines. */
  group: readonly MenuItem[];
  /** A few words above them. */
  label?: ReactNode;
};

export interface MenuProps extends Omit<
  ComponentProps<"div">,
  "children" | "popover"
> {
  /** The button that opens it. */
  trigger: ReactElement<ComponentProps<"button">>;
  /** The actions, in order, alone or in groups. */
  items: readonly (MenuItem | MenuGroup)[];
  /** The side of the button it opens on. It takes the other one when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end";
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Called when it opens and closes. */
  onOpenChange?: (open: boolean) => void;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** Styles the list. */
  className?: string;
}

/** The given button, which does this too unless its own click says no. */
function Trigger({
  element,
  onClick,
  onKeyDown,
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
    onKeyDown(event) {
      element.props.onKeyDown?.(event);
      if (!event.defaultPrevented) onKeyDown?.(event);
    },
  });
}

/** What has the focus once a list is open: nothing yet, or one of its ends. */
type Start = "list" | "first" | "last";

export function Menu({
  trigger,
  items,
  side = "bottom",
  align = "start",
  speed = 140,
  onOpenChange,
  linkComponent = "a",
  className,
  id,
  ref,
  ...props
}: MenuProps) {
  const ownId = useId();
  const menuId = id ?? `${ownId}-menu`;
  const triggerId =
    (isValidElement(trigger) && trigger.props.id) || `${ownId}-button`;
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<Start>("list");
  const byKey = useRef(false);

  function change(next: boolean, key = false) {
    if (next === open) return;
    byKey.current = key;
    setOpen(next);
    onOpenChange?.(next);
  }

  return (
    <>
      <Trigger
        element={trigger}
        id={triggerId}
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          // A click without a pointer has no detail.
          const key = event.detail === 0;
          setStart(key ? "first" : "list");
          change(!open, key);
        }}
        onKeyDown={(event) => {
          const ends = { ArrowDown: "first", ArrowUp: "last" } as const;
          const end = ends[event.key as keyof typeof ends];
          if (!end) return;
          event.preventDefault();
          setStart(end);
          change(true, true);
        }}
      />
      <List
        {...props}
        ref={ref}
        id={menuId}
        labelledBy={triggerId}
        items={items}
        open={open}
        start={start}
        side={side}
        align={align}
        gap={6}
        byKey={byKey}
        speed={speed}
        linkComponent={linkComponent}
        onChange={change}
        onPick={(key) => change(false, key)}
        className={className}
      />
    </>
  );
}

type ListProps = Omit<ComponentProps<"div">, "onChange"> & {
  id: string;
  labelledBy: string;
  items: readonly (MenuItem | MenuGroup)[];
  open: boolean;
  start: Start;
  side: Side;
  align: "start" | "center" | "end";
  gap: number;
  /** Whether a key opened or closed it last. Then it doesn't move. */
  byKey: React.RefObject<boolean>;
  speed: number;
  linkComponent: ElementType;
  onChange: (open: boolean, byKey?: boolean) => void;
  /** Closes everything. */
  onPick: (byKey: boolean) => void;
};

function List({
  id,
  labelledBy,
  items,
  open,
  start,
  side,
  align,
  gap,
  byKey,
  speed,
  linkComponent,
  onChange,
  onPick,
  className,
  style,
  ref,
  ...props
}: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  /** The item whose submenu is open. */
  const [sub, setSub] = useState<number>();
  const [subStart, setSubStart] = useState<Start>("list");
  const subByKey = useRef(false);
  const timer = useRef<number>(undefined);
  const typed = useRef({ text: "", at: 0 });
  useImperativeHandle(ref, () => list.current as HTMLDivElement, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Opened by the browser, before React was there.
  const adopt = useEffectEvent(() => {
    if (list.current?.matches(":popover-open")) onChange(true);
  });
  useEffect(() => adopt(), []);

  const focusStart = useEffectEvent((element: HTMLElement) => {
    const all = getItems(element);
    const target = { list: element, first: all[0], last: all.at(-1) }[start];
    (target ?? element).focus({ preventScroll: target === element });
  });

  const isInstant = useEffectEvent(() => byKey.current);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || !open) return;
    element.toggleAttribute("data-instant", isInstant());
    if (!element.matches(":popover-open")) element.showPopover();
    return () => {
      clearTimeout(timer.current);
      element.toggleAttribute("data-instant", isInstant());
      const focused = document.activeElement;
      const hadFocus =
        !focused || focused === document.body || element.contains(focused);
      if (element.matches(":popover-open")) element.hidePopover();
      if (hadFocus) getButton(element)?.focus({ preventScroll: true });
    };
  }, [open]);

  // It is above everything else, so it follows its button by hand, and leaves
  // when that scrolls out of sight.
  const leave = useEffectEvent(() => onChange(false));
  useLayoutEffect(() => {
    const element = list.current;
    const button = element && getButton(element);
    if (!open || !button) return;
    const follow = () => place(element, button, side, align, gap);
    const onLeave = () => leave();
    follow();
    focusStart(element);
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) leave();
    });
    seen.observe(button);
    const resized = new ResizeObserver(follow);
    resized.observe(element);
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    addEventListener("popstate", onLeave);
    return () => {
      seen.disconnect();
      resized.disconnect();
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      removeEventListener("popstate", onLeave);
    };
  }, [open, side, align, gap]);

  function openSub(index: number, from: Start, key: boolean) {
    clearTimeout(timer.current);
    subByKey.current = key;
    setSubStart(from);
    setSub(index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!isOwn(event)) return;
    const all = getItems(event.currentTarget);
    const at = all.indexOf(document.activeElement as HTMLElement);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const isSub = event.currentTarget.dataset.sub !== undefined;
    const { key } = event;

    if (
      key === "Escape" ||
      (isSub && key === (rtl ? "ArrowRight" : "ArrowLeft"))
    ) {
      // Only this list closes, and not a dialog around it.
      event.preventDefault();
      event.stopPropagation();
      onChange(false, true);
      return;
    }
    if (key === "Tab") {
      // From its button on, as if the menu had not been there.
      onPick(true);
      return;
    }
    const letter =
      key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    const isTyping = event.timeStamp - typed.current.at < typingPause;
    let next: HTMLElement | undefined;
    if (letter && (key !== " " || (isTyping && typed.current.text))) {
      const text = (isTyping ? typed.current.text : "") + key.toLowerCase();
      typed.current = { text, at: event.timeStamp };
      // The same letter again goes on to the next one that starts with it.
      const same = [...text].every((each) => each === text[0]);
      const word = same ? text[0] : text;
      const from = same ? at + 1 : Math.max(at, 0);
      next = [...all.slice(from), ...all.slice(0, from)].find((item) =>
        getText(item).startsWith(word),
      );
    } else {
      const { length } = all;
      next = {
        ArrowDown: all[(at + 1) % length],
        ArrowUp: all[(Math.max(at, 0) - 1 + length) % length],
        Home: all[0],
        End: all[length - 1],
      }[key];
      if (!next) return;
    }
    event.preventDefault();
    next?.focus();
  }

  const all = items.flatMap((item) => ("group" in item ? item.group : [item]));
  function renderItem(item: MenuItem) {
    const index = all.indexOf(item);
    return (
      <Item
        key={index}
        {...item}
        id={`${id}-${index}`}
        subOpen={sub === index}
        subStart={subStart}
        subByKey={subByKey}
        speed={speed}
        linkComponent={linkComponent}
        onPick={onPick}
        onSubChange={(next, key = false) => {
          if (next) openSub(index, key ? "first" : "list", key);
          else if (sub === index) {
            subByKey.current = key;
            setSub(undefined);
          }
        }}
        onHover={() => {
          clearTimeout(timer.current);
          if (sub === index) return;
          if (item.items && !item.disabled) {
            timer.current = window.setTimeout(
              () => openSub(index, "list", false),
              sub === undefined ? openDelay : closeDelay,
            );
          } else if (sub !== undefined) {
            timer.current = window.setTimeout(() => {
              subByKey.current = false;
              setSub(undefined);
            }, closeDelay);
          }
        }}
        onReach={() => clearTimeout(timer.current)}
      />
    );
  }

  return (
    <div
      {...props}
      ref={list}
      id={id}
      popover="auto"
      role="menu"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onToggle={(event) => {
        if (event.target !== event.currentTarget) return;
        // What it is now, because this event comes a little late.
        const isOpen = event.currentTarget.matches(":popover-open");
        if (isOpen !== open) onChange(isOpen);
      }}
      onPointerLeave={(event) => {
        // Off the list, no item is lit, and a key starts from the top.
        const focused = document.activeElement;
        if (event.pointerType !== "mouse" || sub !== undefined) return;
        clearTimeout(timer.current);
        if (event.currentTarget.contains(focused)) {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      style={
        {
          "--menu-in": `${speed}ms`,
          "--menu-out": `${Math.round(speed * 0.7)}ms`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "pointer-events-none fixed z-50 max-h-[calc(100dvh-1rem)] w-max max-w-[min(20rem,calc(100%-1rem))] min-w-44 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-left font-normal whitespace-normal text-popover-foreground opacity-0 shadow-base outline-none transition-[opacity,scale,display,overlay] transition-discrete duration-(--menu-out) ease-(--ease) select-none data-instant:transition-none open:pointer-events-auto open:scale-none open:opacity-100 open:duration-(--menu-in) motion-safe:scale-95 motion-reduce:duration-150! starting:open:opacity-0 motion-safe:starting:open:scale-95",
        // Until the script has placed it, the browser does, where it knows how.
        "supports-[position-area:top]:inset-auto supports-[position-area:top]:m-1.5 supports-[position-area:top]:[position-area:bottom_span-right] supports-[position-area:top]:[position-try-fallbacks:flip-block,flip-inline]",
        className,
      )}
    >
      {items.map((item, index) =>
        "group" in item ? (
          <div
            key={index}
            role="group"
            aria-labelledby={item.label ? `${id}-group-${index}` : undefined}
            className="border-border not-first:mt-1 not-first:border-t not-first:pt-1 not-last:mb-1 not-last:border-b not-last:pb-1 [&+&]:mt-0 [&+&]:border-t-0 [&+&]:pt-0"
          >
            {item.label && (
              <div
                id={`${id}-group-${index}`}
                className="px-2.5 pt-1.5 pb-1 text-sm text-muted-foreground"
              >
                {item.label}
              </div>
            )}
            {item.group.map(renderItem)}
          </div>
        ) : (
          renderItem(item)
        ),
      )}
    </div>
  );
}

function Item({
  id,
  label,
  onSelect,
  href,
  icon,
  shortcut,
  disabled,
  destructive,
  items,
  subOpen,
  subStart,
  subByKey,
  speed,
  linkComponent: Link,
  onPick,
  onSubChange,
  onHover,
  onReach,
}: MenuItem & {
  id: string;
  subOpen: boolean;
  subStart: Start;
  subByKey: React.RefObject<boolean>;
  speed: number;
  linkComponent: ElementType;
  onPick: (byKey: boolean) => void;
  onSubChange: (open: boolean, byKey?: boolean) => void;
  /** The mouse moves over it. */
  onHover: () => void;
  /** The mouse has reached its submenu. */
  onReach: () => void;
}) {
  const subId = `${id}-menu`;
  const isLink = href !== undefined && !disabled && !items;
  const Tag: ElementType = isLink ? Link : "button";

  const row = (
    <Tag
      {...(isLink ? { href } : { type: "button" })}
      id={id}
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      {...(items &&
        !disabled && {
          "aria-haspopup": "menu",
          "aria-expanded": subOpen,
          popoverTarget: subId,
        })}
      onClick={(event: React.MouseEvent) => {
        const key = event.detail === 0;
        if (disabled) return event.preventDefault();
        if (items) {
          event.preventDefault();
          // The mouse has opened it already, by being there.
          const isMouse =
            (event.nativeEvent as PointerEvent).pointerType === "mouse";
          onSubChange(isMouse || key || !subOpen, key);
          return;
        }
        onPick(key);
        onSelect?.();
      }}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        if (!items || disabled) return;
        if (event.key !== (rtl ? "ArrowLeft" : "ArrowRight")) return;
        event.preventDefault();
        event.stopPropagation();
        onSubChange(true, true);
      }}
      onPointerMove={(event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "mouse") return;
        if (document.activeElement === event.currentTarget) return;
        event.currentTarget.focus({ preventScroll: true });
        onHover();
      }}
      className={cn(
        "flex min-h-9 w-full cursor-pointer touch-manipulation items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-base leading-6 outline-none [-webkit-tap-highlight-color:transparent] focus:bg-foreground/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-60 aria-expanded:bg-foreground/10 pointer-coarse:min-h-11",
        destructive && "text-destructive focus:bg-destructive/10",
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            "grid size-5 shrink-0 place-items-center [&_svg]:size-5",
            !destructive && "text-muted-foreground",
          )}
        >
          {icon}
        </span>
      )}
      <span data-label className="min-w-0 grow wrap-anywhere">
        {label}
      </span>
      {shortcut && (
        <span className="shrink-0 pl-4 text-sm whitespace-nowrap text-muted-foreground pointer-coarse:hidden">
          {shortcut}
        </span>
      )}
      {items && (
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="-mr-1 size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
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
      )}
    </Tag>
  );
  if (!items || disabled) return row;

  return (
    <div role="none">
      {row}
      <List
        id={subId}
        labelledBy={id}
        items={items}
        open={subOpen}
        start={subStart}
        side="right"
        align="start"
        gap={2}
        byKey={subByKey}
        speed={speed}
        linkComponent={Link}
        onChange={onSubChange}
        onPick={onPick}
        onPointerEnter={onReach}
        data-sub=""
      />
    </div>
  );
}

function getButton(popup: Element) {
  return document.querySelector<HTMLElement>(
    `[popovertarget="${CSS.escape(popup.id)}"]`,
  );
}

/** The items of a list, without those of its submenus. */
function getItems(list: Element) {
  return [...list.querySelectorAll<HTMLElement>("[role=menuitem]")].filter(
    (item) => item.closest("[role=menu]") === list,
  );
}

function getText(item: Element) {
  const label = item.querySelector("[data-label]");
  return label?.textContent.trim().toLowerCase() ?? "";
}

/** Whether it happened in this list, and not in another popup inside it. */
function isOwn({ target, currentTarget }: React.SyntheticEvent) {
  return (target as Element).closest("[popover], dialog") === currentTarget;
}

type Side = "top" | "bottom" | "left" | "right";

/** Between the popup and the edge of the screen, in pixels. */
const margin = 8;

const otherSides: Record<Side, Side[]> = {
  top: ["bottom"],
  bottom: ["top"],
  left: ["right", "bottom", "top"],
  right: ["left", "bottom", "top"],
};

/** Puts the popup next to what it belongs to, on a side that has room for it,
    and moves it along that side to stay on the screen. */
function place(
  popup: HTMLElement,
  anchor: Element,
  side: Side,
  align: "start" | "center" | "end",
  gap: number,
) {
  const box = anchor.getBoundingClientRect();
  const { clientHeight, clientWidth, offsetWidth } = document.documentElement;
  // Less than clientWidth when the page keeps room for a scrollbar.
  const screenWidth = Math.min(clientWidth, offsetWidth);
  const width = popup.offsetWidth;
  // Its full height, also when it was cut short to fit before.
  const height = popup.scrollHeight + popup.offsetHeight - popup.clientHeight;
  const room = {
    top: box.top - gap - margin,
    bottom: clientHeight - box.bottom - gap - margin,
    left: box.left - gap - margin,
    right: screenWidth - box.right - gap - margin,
  };
  const isBeside = (at: Side) => at === "left" || at === "right";
  const at =
    [side, ...otherSides[side]].find(
      (each) => room[each] >= (isBeside(each) ? width : height),
    ) ?? (room.top > room.bottom ? "top" : "bottom");
  const beside = isBeside(at);

  const most = beside ? clientHeight - 2 * margin : Math.max(room[at], 0);
  const tall = Math.min(height, most);
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const along = beside
    ? { start: box.top, size: box.height, own: tall, screen: clientHeight }
    : { start: box.left, size: box.width, own: width, screen: screenWidth };
  const spare = along.size - along.own;
  const toEnd = (align === "end") !== (rtl && !beside);
  const wanted =
    along.start + (align === "center" ? spare / 2 : toEnd ? spare : 0);
  const spot = Math.max(
    Math.min(wanted, along.screen - along.own - margin),
    margin,
  );
  const left = beside
    ? at === "right"
      ? box.right + gap
      : box.left - gap - width
    : spot;
  const top = beside
    ? spot
    : at === "bottom"
      ? box.bottom + gap
      : box.top - gap - tall;

  const x = beside
    ? at === "right"
      ? 0
      : width
    : box.left + box.width / 2 - left;
  const y = beside
    ? box.top + box.height / 2 - top
    : at === "bottom"
      ? 0
      : tall;
  Object.assign(popup.style, {
    inset: "auto",
    margin: "0",
    positionArea: "none",
    left: `${left}px`,
    top: `${top}px`,
    maxHeight: `${most}px`,
    transformOrigin: `${x}px ${y}px`,
  });
}
