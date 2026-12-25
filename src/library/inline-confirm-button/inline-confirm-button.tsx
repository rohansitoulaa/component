"use client";

import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes inline-confirm-drain {
  to { scale: 0 1; }
}`;

/** How long a new question ignores the confirm button, in milliseconds. */
const settleTime = 600;

export interface InlineConfirmButtonProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** The first label, such as Delete. */
  children: React.ReactNode;
  /** Called after the second press. */
  onConfirm: () => void;
  /** The label that confirms. Name the action, not just yes. */
  confirmLabel?: string;
  /** The label that backs out. */
  cancelLabel?: string;
  /** How long the question stays, in milliseconds. It waits while in use. */
  timeout?: number;
  /** Blocks the first press. */
  disabled?: boolean;
}

export function InlineConfirmButton({
  children,
  onConfirm,
  confirmLabel = "Delete for good",
  cancelLabel = "Keep",
  timeout = 5000,
  disabled,
  className,
  ref,
  ...props
}: InlineConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  const [ready, setReady] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const width = useRef(0);
  const moveFocus = useRef(false);

  useImperativeHandle(ref, () => box.current as HTMLDivElement, []);

  // The box is as wide as what it holds. This plays the change in between.
  useLayoutEffect(() => {
    if (!box.current) return;
    const from = width.current;
    const to = box.current.offsetWidth;
    width.current = to;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from === 0 || from === to || still) return;

    const change = box.current.animate(
      [{ width: `${from}px` }, { width: `${to}px` }],
      { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => change.cancel();
  }, [asking]);

  // The pressed button is replaced, so focus follows to the safe choice and
  // back again.
  useEffect(() => {
    if (moveFocus.current) (asking ? cancel : trigger).current?.focus();
    moveFocus.current = false;
  }, [asking]);

  function show(next: boolean) {
    moveFocus.current = box.current?.contains(document.activeElement) ?? false;
    setAsking(next);
  }

  // The clock stops while the pointer or keyboard focus is on the question.
  // The line only shows it.
  useEffect(() => {
    if (!asking) return;
    let left = timeout;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const inUse =
        box.current?.matches(":hover") ||
        box.current?.querySelector(":focus-visible");
      if (!inUse) left -= now - last;
      last = now;
      setSecondsLeft(Math.ceil(left / 1000));
      if (left <= 0) show(false);
    }, 100);
    return () => clearInterval(timer);
  }, [asking, timeout]);

  // The confirm button can open right under the pointer, so for a moment it
  // takes no clicks.
  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setReady(true), settleTime);
    return () => clearTimeout(timer);
  }, [asking]);

  // Listening on the window comes before any dialog around the button, so
  // Escape closes the question and leaves the dialog open.
  useEffect(() => {
    if (!asking) return;
    function close(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (!box.current?.contains(document.activeElement)) return;
      event.preventDefault();
      event.stopPropagation();
      show(false);
    }
    window.addEventListener("keydown", close, true);
    return () => window.removeEventListener("keydown", close, true);
  }, [asking]);

  function ask() {
    setReady(false);
    setSecondsLeft(Math.ceil(timeout / 1000));
    show(true);
  }

  const button =
    "relative inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,opacity] duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none starting:opacity-0";

  return (
    <>
      <style href="inline-confirm-button" precedence="component">
        {styles}
      </style>
      <div
        {...props}
        ref={box}
        className={cn(
          "inline-flex overflow-hidden rounded-lg bg-secondary text-secondary-foreground select-none",
          className,
        )}
      >
        {asking ? (
          <div role="group" aria-label={confirmLabel} className="group flex">
            <button
              type="button"
              aria-disabled={!ready}
              onClick={(event) => {
                // The later clicks of a double click are never a yes.
                if (!ready || event.detail > 1) return;
                show(false);
                onConfirm();
              }}
              className={cn(
                button,
                "overflow-hidden bg-destructive text-destructive-foreground not-aria-disabled:hover:bg-destructive/85 aria-disabled:cursor-default aria-disabled:opacity-50",
              )}
            >
              {confirmLabel}
              <span
                aria-hidden
                style={{ animationDuration: `${timeout}ms` }}
                className="absolute inset-x-0 bottom-0 h-1 origin-left animate-[inline-confirm-drain_linear_forwards] bg-current opacity-60 group-hover:[animation-play-state:paused] group-has-focus-visible:[animation-play-state:paused] motion-reduce:hidden"
              />
              <span
                aria-hidden
                className="hidden tabular-nums motion-reduce:inline"
              >
                {secondsLeft}
              </span>
            </button>
            <button
              ref={cancel}
              type="button"
              onClick={() => show(false)}
              className={cn(
                button,
                "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {cancelLabel}
            </button>
          </div>
        ) : (
          <button
            ref={trigger}
            type="button"
            disabled={disabled}
            onClick={ask}
            className={cn(
              button,
              "enabled:hover:bg-accent enabled:hover:text-accent-foreground",
            )}
          >
            {children}
          </button>
        )}
      </div>
    </>
  );
}
