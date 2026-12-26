"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { getButtonClass } from "@/library/button/button";
import type { Copy } from "../../lib/agency-type";
import { toQuery } from "../../lib/search";
import { NightsBar } from "./search-bar";

/** The nights and people on the page of a house: one line, and the fields
    behind it, so what it costs comes right after. */
export function NightsFold({
  summary,
  words,
  ...bar
}: Omit<ComponentProps<typeof NightsBar>, "isFolded" | "className" | "pick"> & {
  /** "11 to 14 June, 4 of you". Without nights it is only a button. */
  summary?: string;
  words: Pick<Copy["place"], "change" | "pickNights">;
}) {
  const { search, error } = bar;
  const asked = toQuery(search);
  const [lastAsked, setLastAsked] = useState(asked);
  const [isOpen, setIsOpen] = useState(Boolean(error));
  const root = useRef<HTMLDetailsElement>(null);
  const line = useRef<HTMLElement>(null);
  /** The search that the line has had the focus for. */
  const seen = useRef(asked);

  // The answer is there, so the fields go and what it costs moves up.
  if (asked !== lastAsked) {
    setLastAsked(asked);
    setIsOpen(Boolean(error));
  }

  useEffect(() => {
    if (seen.current === asked) return;
    seen.current = asked;
    // The fields had the focus. It stays with the line that stands for them.
    const active = document.activeElement;
    if (active === document.body || root.current?.contains(active)) {
      line.current?.focus({ preventScroll: true });
    }
  }, [asked]);

  useEffect(() => {
    const controller = new AbortController();
    document.addEventListener(
      "click",
      ({ target }) => {
        const isLink =
          target instanceof Element && target.closest('a[href$="#nights"]');
        if (!isLink) return;
        setIsOpen(true);
        // The bar with that link goes, so the focus comes along.
        requestAnimationFrame(() =>
          line.current?.focus({ preventScroll: true }),
        );
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, []);

  return (
    <details
      ref={root}
      id="nights"
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="scroll-mt-6"
    >
      <summary
        ref={line}
        className={
          summary
            ? "flex min-h-13 cursor-pointer touch-manipulation list-none items-center justify-between gap-4 rounded-xl border border-input bg-card px-4 py-2 text-base text-card-foreground select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
            : getButtonClass({
                size: "lg",
                variant: isOpen ? "outline" : "primary",
                className:
                  "w-full list-none [&::-webkit-details-marker]:hidden",
              })
        }
      >
        {summary ? (
          <>
            <span className="min-w-0 font-medium text-pretty wrap-anywhere">
              {summary}
            </span>
            <span className="shrink-0 underline decoration-1 underline-offset-4">
              {words.change}
            </span>
          </>
        ) : (
          words.pickNights
        )}
      </summary>
      <NightsBar
        {...bar}
        isFolded={false}
        // The dates need the whole width here, also on a wide screen.
        className="mt-3 md:grid-cols-2 lg:grid-cols-2 [&>button[type=submit]]:col-span-full [&>button[type=submit]]:mt-0 [&>button[type=submit]]:w-full [&>div:first-of-type]:col-span-full"
      />
    </details>
  );
}
