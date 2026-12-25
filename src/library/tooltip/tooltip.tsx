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
  type DOMAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How long the next one opens without a wait after the last one closed. */
const warmTime = 400;
/** Time for the mouse to get from the button onto the tooltip. */
const closeDelay = 120;

/** Shared by every tooltip on the page. Only one is open at a time. */
let closeOpenOne: (() => void) | undefined;
let lastClosed = -Infinity;

export interface TooltipProps extends Omit<
  ComponentProps<"div">,
  "children" | "popover" | "content"
> {
  /** What it is for: one button or link. */
  children: ReactElement<HTMLAttributes<HTMLElement>>;
  /** A few words. Don't put anything here that people can't do without: a finger never sees it. */
  content: ReactNode;
  /** The side it opens on. It takes another one when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** How long the mouse rests on the button first, in milliseconds. The next one doesn't wait. */
  delay?: number;
  /** The space between it and the button, in pixels. */
  gap?: number;
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Styles the tooltip. */
  className?: string;
}

export function Tooltip({
  children,
  content,
  side = "top",
  delay = 500,
  gap = 6,
  speed = 130,
  className,
  style,
  id,
  ref,
  onPointerEnter,
  onPointerLeave,
  ...props
}: TooltipProps) {
  const ownId = useId();
  const tipId = id ?? ownId;
  const tip = useRef<HTMLDivElement>(null);
  const anchor = useRef<Element>(null);
  const timer = useRef<number>(undefined);
  const [open, setOpen] = useState(false);
  /** Without moving, because another one was there or a key asked for it. */
  const instant = useRef(false);
  const isOver = useRef(false);
  useImperativeHandle(ref, () => tip.current as HTMLDivElement, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  function show(from: Element, wait: number) {
    clearTimeout(timer.current);
    anchor.current = from;
    if (open) return;
    if (!wait) return setOpen(true);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  }
  function hide(wait = 0) {
    clearTimeout(timer.current);
    if (!wait) return setOpen(false);
    timer.current = window.setTimeout(() => setOpen(false), wait);
  }

  const stay = useEffectEvent(() => {
    if (tip.current && anchor.current) {
      place(tip.current, anchor.current, side, "center", gap);
    }
  });

  useLayoutEffect(() => {
    const element = tip.current;
    if (!element || !open) return;
    const close = () => {
      clearTimeout(timer.current);
      setOpen(false);
    };
    if (closeOpenOne) {
      instant.current = true;
      closeOpenOne();
    }
    closeOpenOne = close;
    element.toggleAttribute("data-instant", instant.current);
    element.showPopover();
    stay();

    const follow = () => stay();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Only the hint goes, and not a dialog around it.
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      removeEventListener("keydown", onKeyDown, { capture: true });
      const replaced = closeOpenOne !== close;
      if (!replaced) closeOpenOne = undefined;
      lastClosed = performance.now();
      element.toggleAttribute("data-instant", replaced);
      element.hidePopover();
    };
  }, [open]);

  return (
    <>
      <Anchor
        element={children}
        tipId={tipId}
        content={content}
        // Not on enter: a dialog that closes over a mouse at rest causes one too.
        onPointerMove={(event) => {
          if (event.pointerType === "touch" || isOver.current) return;
          isOver.current = true;
          const isWarm =
            closeOpenOne !== undefined ||
            performance.now() - lastClosed < warmTime;
          instant.current = isWarm;
          show(event.currentTarget, isWarm ? 0 : delay);
        }}
        onPointerLeave={() => {
          isOver.current = false;
          hide(open ? closeDelay : 0);
        }}
        // Pressing the button is the answer to what it does.
        onPointerDown={() => hide()}
        onFocus={(event) => {
          if (!event.currentTarget.matches(":focus-visible")) return;
          instant.current = true;
          show(event.currentTarget, 0);
        }}
        onBlur={() => hide()}
      />
      <div
        {...props}
        ref={tip}
        id={tipId}
        popover="manual"
        role="tooltip"
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          clearTimeout(timer.current);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          hide(closeDelay);
        }}
        style={
          {
            "--tooltip-in": `${speed}ms`,
            "--tooltip-out": `${Math.round(speed * 0.7)}ms`,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "pointer-events-none fixed z-50 w-max max-w-[min(16rem,calc(100%-1rem))] overflow-hidden rounded-md border-0 bg-foreground px-2.5 py-1.5 text-left text-sm leading-5 font-medium text-pretty wrap-anywhere whitespace-normal text-background opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-(--tooltip-out) ease-(--ease) select-none data-instant:transition-none open:pointer-events-auto open:scale-none open:opacity-100 open:duration-(--tooltip-in) motion-safe:scale-95 motion-reduce:duration-150! starting:open:opacity-0 motion-safe:starting:open:scale-95",
          className,
        )}
      >
        {content}
      </div>
    </>
  );
}

type AnchorEvents = Required<
  Pick<
    DOMAttributes<HTMLElement>,
    "onPointerMove" | "onPointerLeave" | "onPointerDown" | "onFocus" | "onBlur"
  >
>;

/** The given button, which listens for the tooltip too. */
function Anchor({
  element,
  tipId,
  content,
  ...events
}: AnchorEvents & {
  element: ReactElement<HTMLAttributes<HTMLElement>>;
  tipId: string;
  content: ReactNode;
}) {
  if (!isValidElement(element)) return element;
  const own = element.props as HTMLAttributes<HTMLElement> & {
    label?: unknown;
  };
  // An icon button is often called the same. Then it isn't read out twice.
  const isName = [own["aria-label"], own.label].includes(content);
  const describedBy = [own["aria-describedby"], !isName && tipId];

  return cloneElement(element, {
    // The browser would show a second one after this.
    title: undefined,
    "aria-describedby": describedBy.filter(Boolean).join(" ") || undefined,
    onPointerMove(event) {
      own.onPointerMove?.(event);
      events.onPointerMove(event);
    },
    onPointerLeave(event) {
      own.onPointerLeave?.(event);
      events.onPointerLeave(event);
    },
    onPointerDown(event) {
      own.onPointerDown?.(event);
      events.onPointerDown(event);
    },
    onFocus(event) {
      own.onFocus?.(event);
      events.onFocus(event);
    },
    onBlur(event) {
      own.onBlur?.(event);
      events.onBlur(event);
    },
  });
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
