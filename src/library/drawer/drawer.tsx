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
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

/** From this speed on a flick decides, in pixels per millisecond. */
const flick = 0.3;
/** Dragged further out than this share of it, it leaves. */
const farOut = 0.4;
/** How far a finger goes before it is a drag, in pixels. */
const slop = 4;

type Side = "right" | "left" | "bottom";

const sides = {
  right:
    "ml-auto h-full w-(--drawer-size) max-w-[calc(100%-2.5rem)] rounded-l-2xl border-y-0 border-r-0 motion-safe:translate-x-full motion-safe:starting:[[open]>&]:translate-x-full after:inset-y-0 after:left-full after:w-20",
  left: "mr-auto h-full w-(--drawer-size) max-w-[calc(100%-2.5rem)] rounded-r-2xl border-y-0 border-l-0 motion-safe:-translate-x-full motion-safe:starting:[[open]>&]:-translate-x-full after:inset-y-0 after:right-full after:w-20",
  bottom:
    "mx-auto mt-auto max-h-[92dvh] w-full rounded-t-2xl border-b-0 max-sm:border-x-0 motion-safe:translate-y-full motion-safe:starting:[[open]>&]:translate-y-full after:inset-x-0 after:top-full after:h-20 sm:max-w-160",
};

export interface DrawerProps extends Omit<
  ComponentProps<"dialog">,
  "title" | "open" | "onClose" | "onCancel"
> {
  /** The button that opens it. Leave it out when the page opens it with `open`. */
  trigger?: ReactElement<ComponentProps<"button">>;
  /** The heading. It is also the name screen readers say. */
  title: ReactNode;
  /** What it holds. This part scrolls. */
  children?: ReactNode;
  /** Stays in sight at the end, such as a button. One with `data-close` closes it. */
  footer?: ReactNode;
  /** The edge of the screen it comes from. */
  side?: Side;
  /** How wide it is at the side, in pixels. At the bottom it is as tall as what it holds. */
  size?: number;
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Open or closed, when the parent keeps the state. */
  open?: boolean;
  /** Whether it starts open, when it keeps its own state. */
  defaultOpen?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Gets the focus on closing. Without it, what opened it does. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** What screen readers call the button in the corner. */
  closeLabel?: string;
  /** Styles the panel. The rest of the props go to the `<dialog>` around it. */
  className?: string;
}

export function Drawer({
  trigger,
  title,
  children,
  footer,
  side = "right",
  size = 400,
  speed = 250,
  open: givenOpen,
  defaultOpen,
  onOpenChange,
  finalFocus,
  closeLabel = "Close",
  className,
  style,
  id,
  ref,
  onClick,
  ...props
}: DrawerProps) {
  const ownId = useId();
  const dialogId = id ?? ownId;
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const { dialog, open, change, events } = useModal({
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    getFinalFocus: () => finalFocus?.current,
    onShow() {
      const first =
        dialog.current?.querySelector<HTMLElement>("[data-autofocus]");
      // The part that scrolls, so the arrow keys do that from the start.
      (first ?? body.current)?.focus({ preventScroll: true });
    },
  });
  useImperativeHandle(ref, () => dialog.current as HTMLDialogElement, [dialog]);
  useSwipe({ dialog, panel, scrim, side, open, change });

  return (
    <>
      {trigger && (
        <Trigger
          element={trigger}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => change(true)}
          // Opens it before the page's scripts have loaded.
          {...{ command: "show-modal", commandfor: dialogId }}
        />
      )}
      <dialog
        {...props}
        {...events}
        ref={dialog}
        id={dialogId}
        aria-labelledby={`${ownId}-title`}
        onClick={(event) => {
          onClick?.(event);
          const closer = (event.target as Element).closest("[data-close]");
          if (closer?.closest("dialog") === event.currentTarget) change(false);
        }}
        style={
          {
            "--drawer-in": `${speed}ms`,
            "--drawer-out": `${Math.round(speed * 0.8)}ms`,
            "--drawer-size": `${size}px`,
            ...style,
          } as CSSProperties
        }
        className="pointer-events-none fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent p-0 text-left text-base font-normal whitespace-normal text-popover-foreground transition-[display,overlay] transition-discrete duration-(--drawer-leave,var(--drawer-out)) backdrop:bg-transparent open:pointer-events-auto open:flex open:duration-(--drawer-in) data-instant:transition-none motion-reduce:duration-150!"
      >
        {/* Always a dark layer. The class is for projects that set the mode
            with one. */}
        <div
          ref={scrim}
          aria-hidden
          onClick={() => change(false)}
          className="dark absolute inset-0 touch-none bg-background/70 opacity-0 transition-opacity duration-(--drawer-leave,var(--drawer-out)) ease-[cubic-bezier(0.32,0.72,0,1)] [color-scheme:dark] motion-reduce:duration-150! [[data-instant]>&]:transition-none [[open]>&]:opacity-100 [[open]>&]:duration-(--drawer-in) starting:[[open]>&]:opacity-0"
        />
        <div
          ref={panel}
          className={cn(
            // It takes the finger on its way out too, so it can be caught.
            "pointer-events-auto relative flex touch-pan-y flex-col border border-border bg-popover shadow-base transition-[translate,opacity] duration-(--drawer-leave,var(--drawer-out)) ease-[cubic-bezier(0.32,0.72,0,1)] after:absolute after:bg-inherit motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150! [[data-instant]>&]:transition-none [[open]>&]:translate-none [[open]>&]:duration-(--drawer-in) motion-reduce:[[open]>&]:opacity-100 motion-reduce:starting:[[open]>&]:opacity-0",
            sides[side],
            className,
          )}
        >
          <div
            data-grab
            className="shrink-0 cursor-grab active:cursor-grabbing"
          >
            {side === "bottom" && (
              <span
                aria-hidden
                className="mx-auto mt-2 block h-1 w-10 rounded-full bg-input"
              />
            )}
            <div className="flex items-start gap-2 pt-2 pr-3 pb-1 pl-5 sm:pt-4 sm:pr-4 sm:pl-6">
              <h2
                id={`${ownId}-title`}
                className="min-w-0 grow py-2 text-xl leading-7 font-semibold text-balance wrap-anywhere select-none"
              >
                {title}
              </h2>
              <button
                type="button"
                aria-label={closeLabel}
                data-close
                {...{ command: "close", commandfor: dialogId }}
                className="grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 motion-reduce:transition-colors motion-reduce:duration-150"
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
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>
          </div>
          <div
            ref={body}
            tabIndex={-1}
            className="min-h-0 grow overflow-y-auto overscroll-contain px-5 pt-1 pb-5 wrap-anywhere outline-none last:pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6"
          >
            {children}
          </div>
          {footer && (
            <div className="shrink-0 border-t border-border px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
              {footer}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

type Drag = {
  id: number;
  target: Element;
  /** Where the finger was when it got hold of it. */
  start: number;
  across: number;
  /** How far out it was at that moment. */
  base: number;
  offset: number;
  held: boolean;
  moved: boolean;
  /** The last tenth of a second, for its speed. */
  trail: { time: number; offset: number }[];
};

/** Moves the panel with the finger. The styles are set by hand, because React
    is too slow for every move. */
function useSwipe({
  dialog,
  panel,
  scrim,
  side,
  open,
  change,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  scrim: RefObject<HTMLDivElement | null>;
  side: Side;
  open: boolean;
  change: (open: boolean) => void;
}) {
  const isOpen = useEffectEvent(() => open);
  const setOpen = useEffectEvent((next: boolean) => change(next));

  useEffect(() => {
    const root = dialog.current;
    const element = panel.current;
    const shade = scrim.current;
    if (!root || !element || !shade) return;
    const vertical = side === "bottom";
    /** Out of the screen is always more than 0. */
    const way = side === "left" ? -1 : 1;
    const along = (event: PointerEvent) =>
      vertical ? event.clientY : event.clientX;
    const getSize = () =>
      vertical ? element.offsetHeight : element.offsetWidth;
    const getOffset = () => {
      const box = element.getBoundingClientRect();
      return vertical
        ? box.top - element.offsetTop
        : (box.left - element.offsetLeft) * way;
    };
    let drag: Drag | undefined;
    let justDragged = false;

    function write(offset: number) {
      // Pulled the wrong way, it gives a little and then no more.
      const shown = offset < 0 ? (60 * offset) / (120 - offset) : offset;
      const distance = `${shown * way}px`;
      element!.style.translate = vertical ? `0 ${distance}` : distance;
      shade!.style.opacity = String(
        1 - Math.min(Math.max(offset / getSize(), 0), 1),
      );
    }
    function hold(now: Drag, offset: number) {
      now.held = true;
      now.base = offset;
      element!.style.transition = "none";
      shade!.style.transition = "none";
      element!.style.userSelect = "none";
      element!.setPointerCapture(now.id);
      write(offset);
    }
    function letGo() {
      element!.style.transition = "";
      element!.style.translate = "";
      element!.style.userSelect = "";
      shade!.style.transition = "";
      shade!.style.opacity = "";
    }

    const isMoving = () =>
      element.getAnimations().some(({ playState }) => playState === "running");

    function onDown(event: PointerEvent) {
      if (drag || !event.isPrimary || event.button !== 0) return;
      justDragged = false;
      const target = event.target as Element;
      // Something open inside it, such as a menu, has its own presses.
      if (target.closest("dialog, [popover]") !== root) return;
      const isCaught = isMoving();
      const canGrab =
        event.pointerType !== "mouse" || target.closest("[data-grab]");
      if (!isCaught && !canGrab) return;
      if (target.closest("input[type=range], textarea, [data-no-drag]")) return;
      take(event, target, isCaught);
    }

    function take(event: PointerEvent, target: Element, isCaught: boolean) {
      drag = {
        id: event.pointerId,
        target,
        start: along(event),
        across: vertical ? event.clientX : event.clientY,
        base: 0,
        offset: 0,
        held: false,
        moved: false,
        trail: [],
      };
      if (!isCaught) return;
      // Caught on its way. It stays under the finger from here.
      const offset = getOffset();
      hold(drag, offset);
      drag.offset = offset;
      if (!isOpen()) flushSync(() => setOpen(true));
    }

    function onMove(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const moved = along(event) - drag.start;
      if (!drag.held) {
        const aside = Math.abs(
          (vertical ? event.clientX : event.clientY) - drag.across,
        );
        if (Math.max(Math.abs(moved), aside) < slop) return;
        if (
          aside >= Math.abs(moved) ||
          canScroll(drag.target, element!, vertical, moved)
        ) {
          drag = undefined;
          return;
        }
        // From here, so it doesn't jump by what it took to be sure.
        drag.start = along(event);
        hold(drag, 0);
        drag.moved = true;
        return;
      }
      if (Math.abs(moved) > slop) drag.moved = true;
      drag.offset = drag.base + moved * way;
      drag.trail = drag.trail.filter(
        ({ time }) => event.timeStamp - time < 100,
      );
      drag.trail.push({ time: event.timeStamp, offset: drag.offset });
      write(drag.offset);
    }

    function onUp(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const { held, moved, offset, trail } = drag;
      drag = undefined;
      if (!held) return;
      justDragged = moved;
      const first = trail[0];
      const time = event.timeStamp - (first?.time ?? event.timeStamp);
      const speed =
        event.type === "pointerup" && time > 0
          ? (offset - first.offset) / time
          : 0;
      const size = getSize();
      const leaves =
        Math.abs(speed) > flick ? speed > 0 : offset > size * farOut;
      if (leaves) {
        // As fast as the finger was, at the start of this curve.
        const usual = parseFloat(root!.style.getPropertyValue("--drawer-out"));
        const time =
          (2.25 * Math.max(size - offset, 0)) / Math.max(speed, 0.01);
        const leave = Math.min(Math.max(time, 100), usual);
        root!.style.setProperty("--drawer-leave", `${Math.round(leave)}ms`);
        flushSync(() => setOpen(false));
        // With less motion it fades where it was let go.
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still && !root!.open) {
          element!.style.transition = "";
          shade!.style.transition = "";
          shade!.style.opacity = "";
          return;
        }
      }
      letGo();
    }

    /** Without this the browser scrolls, and takes the finger away. */
    function onTouchMove(event: TouchEvent) {
      if (drag?.held && event.cancelable) event.preventDefault();
    }
    /** Letting go over a button ends a drag. It is not a press. */
    function onClick(event: MouseEvent) {
      if (!justDragged || event.detail === 0) return;
      justDragged = false;
      event.preventDefault();
      event.stopPropagation();
    }
    /** Chrome gives a press on a dialog that is closing to the page under it.
        These take it back, when it lands on the panel. */
    let leaving = new AbortController();
    function isOnPanel({ clientX: x, clientY: y }: PointerEvent | Touch) {
      if (isOpen() || !isMoving()) {
        leaving.abort();
        return false;
      }
      const box = element!.getBoundingClientRect();
      return x > box.left && x < box.right && y > box.top && y < box.bottom;
    }
    function onLeavingDown(event: PointerEvent) {
      if (drag || !event.isPrimary || event.button !== 0) return;
      if (!isOnPanel(event)) return;
      event.preventDefault();
      event.stopPropagation();
      take(event, element!, true);
    }
    /** Otherwise the page scrolls, and takes the finger away. */
    function onLeavingTouch(event: TouchEvent) {
      if (drag || isOnPanel(event.changedTouches[0])) event.preventDefault();
    }

    function onBeforeToggle(event: Event) {
      if (event.target !== root) return;
      // Caught while leaving, it still needs the touch that comes with it.
      if (!drag) leaving.abort();
      if ((event as ToggleEvent).newState !== "open") {
        leaving = new AbortController();
        const options = { signal: leaving.signal, capture: true };
        addEventListener("pointerdown", onLeavingDown, options);
        addEventListener("touchstart", onLeavingTouch, {
          ...options,
          passive: false,
        });
        return;
      }
      root!.style.removeProperty("--drawer-leave");
      if (!drag) letGo();
    }

    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener("pointerdown", onDown, { signal });
    element.addEventListener("pointermove", onMove, { signal });
    element.addEventListener("pointerup", onUp, { signal });
    element.addEventListener("pointercancel", onUp, { signal });
    element.addEventListener("touchmove", onTouchMove, {
      signal,
      passive: false,
    });
    element.addEventListener("click", onClick, { signal, capture: true });
    root.addEventListener("beforetoggle", onBeforeToggle, { signal });
    return () => {
      controller.abort();
      leaving.abort();
      letGo();
    };
  }, [dialog, panel, scrim, side]);
}

/** Whether something under the finger can still scroll the way it moves. */
function canScroll(
  target: Element,
  panel: Element,
  vertical: boolean,
  moved: number,
) {
  for (
    let element: Element | null = target;
    element && element !== panel;
    element = element.parentElement
  ) {
    const style = getComputedStyle(element);
    const overflow = vertical ? style.overflowY : style.overflowX;
    if (overflow !== "auto" && overflow !== "scroll") continue;
    const at = vertical ? element.scrollTop : Math.abs(element.scrollLeft);
    const room = vertical
      ? element.scrollHeight - element.clientHeight
      : element.scrollWidth - element.clientWidth;
    if (room > 1 && (moved > 0 ? at > 0 : at < room - 1)) return true;
  }
  return false;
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
