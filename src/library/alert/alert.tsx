"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How long it takes to fold away, in milliseconds. */
const leaveTime = 200;

/* Amber isn't in the theme, so it is the theme's red, turned towards yellow at
   the same strength. Older browsers get the text colour. */
const tones = {
  info: "[--tone:var(--accent-foreground)] [--ground:var(--accent)]",
  success: "[--tone:var(--primary)]",
  warning:
    "[--tone:var(--foreground)] supports-[color:oklch(from_red_l_c_h)]:[--tone:oklch(from_var(--destructive)_l_c_calc(h+45))]",
  danger: "[--tone:var(--destructive)]",
};

/** Each tone has its own outline too, for people who don't see the colour. */
const marks = {
  info: "M10 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15ZM10 9.2v4.3M10 6.4v.1",
  success:
    "M10 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15ZM6.7 10.3l2.3 2.3 4.4-4.9",
  warning: "M10 3 18 16.7H2L10 3ZM10 8.2v4M10 14.4v.1",
  danger:
    "M6.9 2.5h6.2l4.4 4.4v6.2l-4.4 4.4H6.9l-4.4-4.4V6.9l4.4-4.4ZM10 6.4v4.4M10 13.5v.1",
};

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** What happened, in one line. */
  title: ReactNode;
  /** What it means for them, or what to do. */
  children?: ReactNode;
  /** How serious it is. It sets the colour and the mark. */
  tone?: "info" | "success" | "warning" | "danger";
  /** What helps right now, such as a Button or a link. */
  action?: ReactNode;
  /** Shows a close button. */
  closable?: boolean;
  /** Called as soon as it is closed. */
  onClose?: () => void;
  /** What screen readers hear on the close button. */
  closeLabel?: string;
}

export function Alert({
  title,
  children,
  tone = "info",
  action,
  closable = false,
  onClose,
  closeLabel = "Close message",
  className,
  ref,
  ...props
}: AlertProps) {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"open" | "leaving" | "gone">("open");
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  useEffect(() => {
    if (state !== "leaving") return;
    const timer = setTimeout(() => setState("gone"), leaveTime);
    return () => clearTimeout(timer);
  }, [state]);

  function close() {
    if (state !== "open") return;
    if (root.current?.contains(document.activeElement)) {
      getNeighbour(root.current)?.focus({ preventScroll: true });
    }
    setState("leaving");
    onClose?.();
  }

  if (state === "gone") return null;
  const leaving = state === "leaving";

  return (
    <div
      // Something that went wrong is read out at once, the rest when it suits.
      role={tone === "danger" ? "alert" : "status"}
      {...props}
      ref={root}
      inert={leaving}
      className={cn(
        "grid w-full min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[1fr] text-left transition-[grid-template-rows,opacity] duration-200 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
        leaving && "grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">
        <div
          className={cn(
            "@container rounded-xl border border-[color-mix(in_oklab,var(--tone)_35%,var(--border))] bg-(--ground) text-card-foreground [--ground:color-mix(in_oklab,var(--tone)_9%,var(--card))]",
            tones[tone],
          )}
        >
          <div className="flex items-start gap-3 py-3 pr-3 pl-4">
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-2 size-5 shrink-0 text-(--tone)"
            >
              <path d={marks[tone]} />
            </svg>
            <div className="flex min-w-0 grow flex-col items-start gap-x-4 gap-y-3 @md:flex-row">
              <div className="min-w-0 grow py-1.5 wrap-anywhere">
                <p className="font-semibold text-pretty">{title}</p>
                {children && <div className="text-pretty">{children}</div>}
              </div>
              {action && (
                <div className="flex max-w-full shrink-0 flex-wrap gap-2 pb-1 @md:pb-0">
                  {action}
                </div>
              )}
            </div>
            {closable && (
              <button
                type="button"
                aria-label={closeLabel}
                onClick={close}
                className="relative grid size-9 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg transition-[background-color,scale] duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] hover:bg-foreground/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 motion-safe:active:scale-95 motion-reduce:transition-colors motion-reduce:duration-150 noscript:hidden pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="size-4.5"
                >
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** What comes after it on the page, or else before it, so that the focus has
    somewhere to go. */
function getNeighbour(element: Element) {
  const all = [
    ...document.querySelectorAll<HTMLElement>(
      "a[href], button, input, select, textarea, summary, [tabindex]",
    ),
  ].filter(
    (each) =>
      each.tabIndex >= 0 &&
      !each.matches(":disabled, [inert] *") &&
      !element.contains(each) &&
      each.checkVisibility({ visibilityProperty: true }),
  );
  const isAfter = (each: Element) =>
    element.compareDocumentPosition(each) & Node.DOCUMENT_POSITION_FOLLOWING;
  return all.find(isAfter) ?? all.at(-1);
}
