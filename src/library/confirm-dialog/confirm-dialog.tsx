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

/** The button can open right under the pointer, so for this long it takes no
    press, in milliseconds. The rest of a double click ends in it. */
const guard = 350;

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

const buttonClass =
  "relative inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.98] motion-reduce:transition-colors motion-reduce:duration-150 sm:min-h-10";

const tones = {
  destructive:
    "bg-destructive text-destructive-foreground not-aria-disabled:hover:bg-destructive/85",
  primary:
    "bg-primary text-primary-foreground not-aria-disabled:hover:bg-primary/85",
};

export interface ConfirmDialogProps extends Omit<
  ComponentProps<"dialog">,
  "title" | "children" | "open" | "onClose" | "onCancel"
> {
  /** The button that opens it. Leave it out when the page opens it with `open`. */
  trigger?: ReactElement<ComponentProps<"button">>;
  /** What is about to happen, as a question. */
  title: ReactNode;
  /** What is gone afterwards, and for whom. */
  description: ReactNode;
  /** Says what the button does, such as "Delete 3 photos". */
  confirmLabel: string;
  /** The way out. It has the focus at the start. */
  cancelLabel?: string;
  /** Does it. Return a promise and it stays open until that is done. */
  onConfirm: () => unknown;
  /** Shown when `onConfirm` fails. */
  errorText?: ReactNode;
  /** What screen readers hear while it's being done. */
  busyLabel?: string;
  /** The colour of the button. */
  tone?: "destructive" | "primary";
  /** How it arrives: out of the button that was pressed, from below, or in place. */
  entrance?: "grow" | "rise" | "fade";
  /** How long it takes to arrive, in milliseconds. It leaves faster. */
  speed?: number;
  /** Open or closed, when the parent keeps the state. */
  open?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Gets the focus once it's done, because the button that opened it is often gone by then. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** Styles the panel. The rest of the props go to the `<dialog>` around it. */
  className?: string;
}

export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  errorText = "That didn’t go through. Try again.",
  busyLabel = "One moment",
  tone = "destructive",
  entrance = "grow",
  speed = 200,
  open: givenOpen,
  onOpenChange,
  finalFocus,
  className,
  style,
  id,
  ref,
  ...props
}: ConfirmDialogProps) {
  const ownId = useId();
  const dialogId = id ?? ownId;
  const panel = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const shownAt = useRef(-Infinity);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"done" | "failed">();
  /** Said yes to. A ref, because it may take this dialog off the page with it,
      before there is a result. */
  const confirmed = useRef(false);
  const { dialog, open, change, events } = useModal({
    open: givenOpen,
    onOpenChange(next) {
      if (!next) {
        // Without a result, someone closed it while it was being done.
        confirmed.current = result === "done";
        if (result === "failed") setResult(undefined);
      }
      onOpenChange?.(next);
    },
    getFinalFocus: () => (confirmed.current ? finalFocus?.current : null),
    onShow(opener) {
      shownAt.current = performance.now();
      confirmed.current = false;
      if (result === "done") setResult(undefined);
      if (panel.current) setOrigin(panel.current, opener);
      cancel.current?.focus({ preventScroll: true });
    },
  });
  useImperativeHandle(ref, () => dialog.current as HTMLDialogElement, [dialog]);

  // It may have been closed in the meantime. Then a failure opens it again,
  // because it would go unseen.
  const finish = useEffectEvent((how: "done" | "failed") => {
    change(how === "failed");
  });
  useEffect(() => {
    if (result) finish(result);
  }, [result]);

  async function confirm(byPointer: boolean) {
    if (busy) return;
    if (byPointer && performance.now() - shownAt.current < guard) {
      cancel.current?.focus({ preventScroll: true });
      return;
    }
    setResult(undefined);
    confirmed.current = true;
    try {
      const doing = onConfirm();
      if (doing instanceof Promise) {
        setBusy(true);
        await doing;
      }
      setResult("done");
    } catch {
      confirmed.current = false;
      setResult("failed");
    } finally {
      setBusy(false);
    }
  }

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
        role="alertdialog"
        aria-labelledby={`${ownId}-title`}
        aria-describedby={`${ownId}-text`}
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
          onClick={() => change(false)}
          className="dark absolute inset-0 touch-none bg-background/70 opacity-0 transition-opacity duration-(--dialog-out) ease-(--ease) [color-scheme:dark] motion-reduce:duration-150! [[data-instant]>&]:transition-none [[open]>&]:opacity-100 [[open]>&]:duration-(--dialog-in) starting:[[open]>&]:opacity-0"
        />
        <div
          ref={panel}
          className={cn(
            "relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl border border-border bg-popover opacity-0 shadow-base transition-[opacity,scale,translate] duration-(--dialog-out) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150! max-sm:border-x-0 max-sm:border-b-0 sm:max-h-[calc(100dvh-2rem)] sm:max-w-sm sm:rounded-2xl [[data-instant]>&]:transition-none [[open]>&]:translate-none [[open]>&]:scale-none [[open]>&]:opacity-100 [[open]>&]:duration-(--dialog-in) starting:[[open]>&]:opacity-0",
            entrances[entrance],
            startingEntrances[entrance],
            className,
          )}
        >
          <div className="p-5 wrap-anywhere sm:p-6">
            <h2
              id={`${ownId}-title`}
              className="text-xl leading-7 font-semibold text-balance"
            >
              {title}
            </h2>
            <div
              id={`${ownId}-text`}
              className="mt-2 text-pretty text-muted-foreground"
            >
              {description}
            </div>
            <div role="alert">
              {result === "failed" && (
                <p className="mt-3 text-pretty text-destructive">{errorText}</p>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 flex flex-col-reverse gap-2 bg-inherit px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:flex-wrap sm:justify-end sm:px-6 sm:pb-6">
            <button
              ref={cancel}
              type="button"
              onClick={() => change(false)}
              className={cn(
                buttonClass,
                "bg-secondary text-secondary-foreground hover:bg-secondary/70",
              )}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              aria-disabled={busy || undefined}
              aria-busy={busy || undefined}
              onClick={(event) => confirm(event.detail > 0)}
              className={cn(
                buttonClass,
                "aria-busy:cursor-progress",
                tones[tone],
              )}
            >
              <span className={cn(busy && "opacity-0")}>{confirmLabel}</span>
              {busy && (
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  className="absolute size-5 animate-spin motion-reduce:animate-pulse"
                >
                  <path
                    d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
          <span role="status" className="sr-only">
            {busy && busyLabel}
          </span>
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
