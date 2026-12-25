"use client";

import {
  useCallback,
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type CallBarLink = { label: ReactNode; href: string };

export interface CallBarProps extends Omit<ComponentProps<"div">, "children"> {
  /** Who you'll ring, such as "Call Josie", and the `tel:` link. */
  call: CallBarLink;
  /** One more thing to do, beside it. */
  action?: CallBarLink;
  /** How far the page is scrolled before it shows, in pixels. 0 shows it from the start. */
  after?: number;
  /** What screen readers call it. */
  label?: string;
  /** The link element for `action`, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** What opens a phone's keyboard. */
const field =
  "textarea, [contenteditable=true], input:not([type=button], [type=checkbox], [type=color], [type=file], [type=image], [type=radio], [type=range], [type=reset], [type=submit])";

function subscribe(onChange: () => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  addEventListener("scroll", onChange, options);
  addEventListener("resize", onChange, options);
  document.addEventListener("focusin", onChange, options);
  document.addEventListener(
    "focusout",
    // On its way to another element, which "focusin" reports.
    (event) => event.relatedTarget || onChange(),
    options,
  );
  return () => controller.abort();
}

function isShown(after: number) {
  const active = document.activeElement;
  if (active?.matches(field)) return false;
  // It stays while the keyboard is in it, so the focus is never lost.
  if (active?.matches("[data-call-bar] :focus-visible")) return true;
  if (scrollY >= after || after <= 0) return true;
  // On a short page the end comes first, with room kept for the bar.
  const { scrollHeight, clientHeight } = document.documentElement;
  return scrollY > 0 && scrollY + clientHeight >= scrollHeight - 1;
}

export function CallBar({
  call,
  action,
  after = 480,
  label = "Get in touch",
  linkComponent: Link = "a",
  className,
  ...props
}: CallBarProps) {
  const shown = useSyncExternalStore(
    subscribe,
    useCallback(() => isShown(after), [after]),
    () => false,
  );

  return (
    <>
      {/* As high as the bar, so the end of the page can be read above it. */}
      <div
        aria-hidden
        className="h-[calc(4rem+env(safe-area-inset-bottom,0px))] lg:hidden noscript:hidden print:hidden"
      />
      <div
        {...props}
        data-call-bar=""
        role="region"
        aria-label={label}
        inert={!shown}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 bg-background px-4 pb-[env(safe-area-inset-bottom,0px)] text-foreground transition-[translate,opacity] ease-(--ease) before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border lg:hidden print:hidden",
          shown
            ? "duration-200"
            : "translate-y-full duration-150 motion-reduce:translate-y-0 motion-reduce:opacity-0",
          className,
        )}
      >
        <div className="flex h-16 items-center gap-2">
          <a
            href={call.href}
            className={getButtonClass({
              size: "lg",
              className: "min-w-0 grow touch-manipulation px-4",
            })}
          >
            <span className="truncate">{call.label}</span>
          </a>
          {action && (
            <Link
              href={action.href}
              className={getButtonClass({
                variant: "outline",
                size: "lg",
                className: "min-w-0 max-w-1/2 shrink-0 touch-manipulation px-4",
              })}
            >
              <span className="truncate">{action.label}</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
