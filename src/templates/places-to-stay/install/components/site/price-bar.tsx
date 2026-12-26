"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAlone } from "@/templates/shared/components/site/thumb-bar";
import { ButtonLink } from "./button-link";

function subscribe(onChange: () => void) {
  document.addEventListener("focusin", onChange);
  document.addEventListener("focusout", onChange);
  return () => {
    document.removeEventListener("focusin", onChange);
    document.removeEventListener("focusout", onChange);
  };
}

/** Somebody types, so the keyboard of a phone is open. */
const isTyping = () =>
  Boolean(document.activeElement?.matches("input:not([type=checkbox])"));

/** On a phone, what it costs and the one thing to do. The price isn't on the
    button, because asking costs nothing. */
export function PriceBar({
  price,
  detail,
  action,
  others,
}: {
  price: ReactNode;
  detail: string;
  action: { label: string; href: string };
  /** What does the same in the page, as a selector. */
  others: string;
}) {
  const isAlone = useAlone(others);
  const typing = useSyncExternalStore(subscribe, isTyping, () => false);
  const isShown = isAlone && !typing;
  return (
    <>
      {/* As high as the bar, so the end of the page can be read above it. */}
      <div
        aria-hidden
        className="h-[calc(4.5rem+env(safe-area-inset-bottom,0px))] lg:hidden noscript:hidden max-lg:[html:has(&)]:scroll-pb-24"
      />
      <div
        role="region"
        aria-label={action.label}
        inert={!isShown}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background px-4 pb-[env(safe-area-inset-bottom,0px)] transition-[translate,opacity] ease-(--ease) md:px-8 lg:hidden print:hidden",
          isShown
            ? "duration-200"
            : "translate-y-full duration-150 motion-reduce:translate-y-0 motion-reduce:opacity-0",
        )}
      >
        <div className="flex min-h-18 items-center justify-between gap-4 py-2">
          <p className="min-w-0">
            <span className="block text-xl leading-tight font-semibold tabular-nums">
              {price}
            </span>
            <span className="block text-sm leading-tight text-pretty text-muted-foreground">
              {detail}
            </span>
          </p>
          <ButtonLink href={action.href} size="lg" className="shrink-0">
            {action.label}
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
