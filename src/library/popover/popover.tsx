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
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* Until the script has placed it, the browser does, where it knows how. Others
   show it in the middle of the screen. */
const unscripted = {
  top: "supports-[position-area:top]:[position-area:top]",
  bottom: "supports-[position-area:top]:[position-area:bottom]",
  left: "supports-[position-area:top]:[position-area:left]",
  right: "supports-[position-area:top]:[position-area:right]",
};

export interface PopoverProps extends Omit<
  ComponentProps<"div">,
  "title" | "popover"
> {
  /** The button it belongs to. */
  trigger: ReactElement<ComponentProps<"button">>;
  /** A heading, which is also its name. Without one, pass `aria-label`. */
  title?: ReactNode;
  /** Anything: text, fields, a list. A button with `data-close` closes it. */
  children?: ReactNode;
  /** The side of the button it opens on. It takes another one when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end";
  /** The space between it and the button, in pixels. */
  gap?: number;
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Open or closed, when the parent keeps the state. */
  open?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Styles the popup. */
  className?: string;
}

export function Popover({
  trigger,
  title,
  children,
  side = "bottom",
  align = "center",
  gap = 8,
  speed = 160,
  open: givenOpen,
  onOpenChange,
  className,
  style,
  id,
  ref,
  onClick,
  onKeyDown,
  onBlur,
  onToggle,
  ...props
}: PopoverProps) {
  const ownId = useId();
  const popupId = id ?? ownId;
  const popup = useRef<HTMLDivElement>(null);
  const [ownOpen, setOwnOpen] = useState(false);
  const open = givenOpen ?? ownOpen;
  /** Goes up when the browser closed it, in case the parent wants it open. */
  const [closed, setClosed] = useState(0);
  /** A key opens and closes it at once. */
  const byKey = useRef(false);
  useImperativeHandle(ref, () => popup.current as HTMLDivElement, []);

  function change(next: boolean, key = false) {
    if (next === open) return;
    byKey.current = key;
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  // Opened by the browser, before React was there.
  const adopt = useEffectEvent(() => {
    if (popup.current?.matches(":popover-open")) change(true);
  });
  useEffect(() => adopt(), []);

  const isInstant = useEffectEvent(() => byKey.current);
  useLayoutEffect(() => {
    const element = popup.current;
    if (!element || !open) return;
    element.toggleAttribute("data-instant", isInstant());
    if (!element.matches(":popover-open")) element.showPopover();
    return () => {
      element.toggleAttribute("data-instant", isInstant());
      const focused = document.activeElement;
      const hadFocus =
        !focused || focused === document.body || element.contains(focused);
      if (element.matches(":popover-open")) element.hidePopover();
      if (hadFocus) getButton(element)?.focus({ preventScroll: true });
    };
  }, [open, closed]);

  // It is above everything else, so it follows its button by hand, and leaves
  // when that scrolls out of sight.
  const leave = useEffectEvent(() => change(false));
  useLayoutEffect(() => {
    const element = popup.current;
    const button = element && getButton(element);
    if (!open || !button) return;
    const follow = () => place(element, button, side, align, gap);
    const onLeave = () => leave();
    follow();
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

  useLayoutEffect(() => {
    const element = popup.current;
    if (!element || !open) return;
    const first = element.querySelector<HTMLElement>("[data-autofocus]");
    (first ?? element).focus({ preventScroll: true });
  }, [open, closed]);

  return (
    <>
      <Trigger
        element={trigger}
        popoverTarget={popupId}
        aria-haspopup="dialog"
        aria-expanded={open}
        // A click without a pointer has no detail.
        onClick={(event) => change(!open, event.detail === 0)}
      />
      <div
        {...props}
        ref={popup}
        id={popupId}
        popover="auto"
        role="dialog"
        aria-labelledby={title ? `${ownId}-title` : undefined}
        tabIndex={-1}
        onToggle={(event) => {
          onToggle?.(event);
          if (event.target !== event.currentTarget) return;
          // What it is now, because this event comes a little late.
          const isShown = event.currentTarget.matches(":popover-open");
          change(isShown);
          if (open && !isShown) setClosed(closed + 1);
        }}
        onClick={(event) => {
          onClick?.(event);
          const closer = (event.target as Element).closest("[data-close]");
          if (closer && isOwn(event)) change(false, event.detail === 0);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || event.defaultPrevented) return;
          if (!open || !isOwn(event)) return;
          // Only this closes, and not a dialog around it.
          event.preventDefault();
          event.stopPropagation();
          change(false, true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget;
          if (!next || event.currentTarget.contains(next)) return;
          if (next !== getButton(event.currentTarget)) change(false);
        }}
        style={
          {
            "--popover-in": `${speed}ms`,
            "--popover-out": `${Math.round(speed * 0.7)}ms`,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "pointer-events-none fixed z-50 max-h-[calc(100dvh-1rem)] w-max max-w-[min(20rem,calc(100%-1rem))] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-4 text-left text-base font-normal text-pretty wrap-anywhere whitespace-normal text-popover-foreground opacity-0 shadow-base outline-none transition-[opacity,scale,display,overlay] transition-discrete duration-(--popover-out) ease-(--ease) data-instant:transition-none open:pointer-events-auto open:scale-none open:opacity-100 open:duration-(--popover-in) motion-safe:scale-95 motion-reduce:duration-150! starting:open:opacity-0 motion-safe:starting:open:scale-95 supports-[position-area:top]:inset-auto supports-[position-area:top]:m-2 supports-[position-area:top]:[position-try-fallbacks:flip-block,flip-inline]",
          unscripted[side],
          className,
        )}
      >
        {title && (
          <h2 id={`${ownId}-title`} className="mb-2 font-semibold text-balance">
            {title}
          </h2>
        )}
        {children}
      </div>
    </>
  );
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

function getButton(popup: Element) {
  return document.querySelector<HTMLElement>(
    `[popovertarget="${CSS.escape(popup.id)}"]`,
  );
}

/** Whether it happened in this popup, and not in another one inside it. */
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
