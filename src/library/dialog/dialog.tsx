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
import { cn } from "@/lib/utils";

const sizes = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-2xl",
};

/* Where it comes from. On a phone it is a sheet, which always comes up from
   the bottom, unless it only fades. */
const entrances = {
  grow: "max-sm:motion-safe:translate-y-full sm:motion-safe:scale-90",
  rise: "motion-safe:translate-y-full sm:motion-safe:translate-y-6",
  fade: "",
};
const startingEntrances = {
  grow: "max-sm:motion-safe:starting:[[open]>&]:translate-y-full sm:motion-safe:starting:[[open]>&]:scale-90",
  rise: "motion-safe:starting:[[open]>&]:translate-y-full sm:motion-safe:starting:[[open]>&]:translate-y-6",
  fade: "",
};

export interface DialogProps extends Omit<
  ComponentProps<"dialog">,
  "title" | "open" | "onClose" | "onCancel"
> {
  /** The button that opens it. Leave it out when the page opens it with `open`. */
  trigger?: ReactElement<ComponentProps<"button">>;
  /** The heading. It is also the name screen readers say. */
  title: ReactNode;
  /** The text under the title. */
  description?: ReactNode;
  /** Anything else it holds, such as fields. */
  children?: ReactNode;
  /** The buttons at the end, the main one last. One with `data-close` also closes it. */
  actions?: ReactNode;
  /** How it arrives: out of the button that was pressed, from below, or in place. */
  entrance?: "grow" | "rise" | "fade";
  /** How wide it gets. */
  size?: "sm" | "md" | "lg";
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Open or closed, when the parent keeps the state. */
  open?: boolean;
  /** Whether it starts open, when it keeps its own state. */
  defaultOpen?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Turn it off while something is being saved. Then nothing closes it but the page. */
  dismissible?: boolean;
  /** Gets the focus on closing. Without it, what opened it does. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** What screen readers call the button in the corner. */
  closeLabel?: string;
  /** Styles the panel. The rest of the props go to the `<dialog>` around it. */
  className?: string;
}

export function Dialog({
  trigger,
  title,
  description,
  children,
  actions,
  entrance = "grow",
  size = "md",
  speed = 220,
  open: givenOpen,
  defaultOpen,
  onOpenChange,
  dismissible = true,
  finalFocus,
  closeLabel = "Close",
  className,
  style,
  id,
  ref,
  onClick,
  ...props
}: DialogProps) {
  const ownId = useId();
  const dialogId = id ?? ownId;
  const panel = useRef<HTMLDivElement>(null);
  const { dialog, open, change, events } = useModal({
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    locked: !dismissible,
    getFinalFocus: () => finalFocus?.current,
    onShow(opener) {
      if (!panel.current) return;
      setOrigin(panel.current, opener);
      const first =
        panel.current.querySelector<HTMLElement>("[data-autofocus]");
      (first ?? panel.current).focus({ preventScroll: true });
    },
  });
  useImperativeHandle(ref, () => dialog.current as HTMLDialogElement, [dialog]);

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
        aria-describedby={description ? `${ownId}-text` : undefined}
        onClick={(event) => {
          onClick?.(event);
          const closer = (event.target as Element).closest("[data-close]");
          if (closer?.closest("dialog") === event.currentTarget) change(false);
        }}
        style={
          {
            "--dialog-in": `${speed}ms`,
            "--dialog-out": `${Math.round(speed * 0.7)}ms`,
            ...style,
          } as CSSProperties
        }
        className="pointer-events-none fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none items-end justify-items-center overflow-clip bg-transparent p-0 text-left text-base font-normal whitespace-normal text-popover-foreground transition-[display,overlay] transition-discrete duration-(--dialog-out) backdrop:bg-transparent open:pointer-events-auto open:grid open:duration-(--dialog-in) data-instant:transition-none motion-reduce:duration-150! sm:items-center sm:p-4"
      >
        {/* Always a dark layer. The class is for projects that set the mode
            with one. */}
        <div
          aria-hidden
          onClick={() => dismissible && change(false)}
          className="dark absolute inset-0 touch-none bg-background/70 opacity-0 transition-opacity duration-(--dialog-out) ease-(--ease) [color-scheme:dark] motion-reduce:duration-150! [[data-instant]>&]:transition-none [[open]>&]:opacity-100 [[open]>&]:duration-(--dialog-in) starting:[[open]>&]:opacity-0"
        />
        <div
          ref={panel}
          tabIndex={-1}
          className={cn(
            "relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl border border-border bg-popover opacity-0 shadow-base outline-none transition-[opacity,scale,translate] duration-(--dialog-out) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150! max-sm:border-x-0 max-sm:border-b-0 sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl [[data-instant]>&]:transition-none [[open]>&]:translate-none [[open]>&]:scale-none [[open]>&]:opacity-100 [[open]>&]:duration-(--dialog-in) starting:[[open]>&]:opacity-0",
            entrances[entrance],
            startingEntrances[entrance],
            sizes[size],
            className,
          )}
        >
          <div className="sticky top-0 z-10 flex items-start gap-2 bg-inherit pt-3 pr-3 pl-5 sm:pt-4 sm:pr-4 sm:pl-6">
            <h2
              id={`${ownId}-title`}
              className="min-w-0 grow py-2 text-xl leading-7 font-semibold text-balance wrap-anywhere"
            >
              {title}
            </h2>
            {dismissible && (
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
            )}
          </div>
          <div className="px-5 pb-5 wrap-anywhere sm:px-6 sm:pb-6">
            {description && (
              <div
                id={`${ownId}-text`}
                className="text-pretty text-muted-foreground"
              >
                {description}
              </div>
            )}
            {children && <div className="mt-4 first:mt-0">{children}</div>}
          </div>
          {actions && (
            <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-2 bg-inherit px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-sm:[&>*]:min-h-11 sm:flex-row sm:flex-wrap sm:justify-end sm:px-6 sm:pb-6">
              {actions}
            </div>
          )}
        </div>
      </dialog>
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

/** Makes it grow out of what was pressed. The panel is still at its full place,
    whatever its scale, because offsets don't count that. */
function setOrigin(panel: HTMLElement, opener: Element | null) {
  const box = opener?.getBoundingClientRect();
  panel.style.transformOrigin = box?.width
    ? `${box.left + box.width / 2 - panel.offsetLeft}px ${box.top + box.height / 2 - panel.offsetTop}px`
    : "";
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
