"use client";

import { useEffect } from "react";
import { getButtonClass } from "@/library/button/button";
import { cn } from "@/lib/utils";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Agency, Copy } from "../../lib/agency-type";
import type { Wish } from "../../lib/places-type";
import { toHref, toQuery } from "../../lib/search";
import { fill } from "../../lib/words";
import { changeKept, setKept, useKept } from "./kept";
import { useScripts } from "./use-scripts";

const formId = "keep";
const barId = "kept";

/** What the address says wins over what the tab still knows. */
export function KeepSync({ slugs }: { slugs: string[] }) {
  const places = slugs.join(",");
  useEffect(() => {
    if (places) setKept(places.split(","));
  }, [places]);
  return null;
}

/** Puts a house aside. Without scripts it is a field of the form at the end. */
export function KeepBox({
  slug,
  name,
  words,
  first,
  onlyKept = false,
  hasBar = false,
}: {
  slug: string;
  name: string;
  words: Copy["keep"];
  /** The houses in the address. */
  first: string[];
  /** For a house that doesn't fit: it can only be taken out. */
  onlyKept?: boolean;
  /** What to do with it is at the end of this page. */
  hasBar?: boolean;
}) {
  const hasScripts = useScripts();
  const { kept } = useKept(first);
  const isKept = kept.includes(slug);
  if (onlyKept && !isKept) return null;
  const box = (
    <label
      className={getButtonClass({
        variant: "outline",
        className:
          "min-h-11 gap-2 has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
      })}
    >
      <input
        type="checkbox"
        name="places"
        // One text, because two parts are read out without a space.
        aria-label={`${words.keep} ${name}`}
        value={slug}
        form={formId}
        checked={isKept}
        onChange={() => changeKept(slug)}
        className="size-4 scroll-my-6 cursor-pointer accent-primary outline-none"
      />
      <span aria-hidden className="grid">
        {/* As wide as the longer word, so nothing moves. */}
        {[words.keep, words.kept].map((word, index) => (
          <span
            key={index}
            className={cn(
              "col-start-1 row-start-1",
              isKept !== (index === 1) && "invisible",
            )}
          >
            {word}
          </span>
        ))}
      </span>
    </label>
  );
  if (!hasBar) return box;
  return (
    <div className="relative">
      {box}
      {isKept && hasScripts && (
        // By keyboard the bar would be behind every house that follows.
        <a
          href={`#${barId}`}
          onClick={(event) => {
            const [first] = document.querySelectorAll<HTMLElement>(
              `#${barId} a`,
            );
            if (!first) return;
            event.preventDefault();
            first.focus();
          }}
          className="pointer-events-none absolute start-0 top-full md:start-auto md:end-0 z-10 mt-2 rounded-lg bg-primary px-4 py-3 font-semibold whitespace-nowrap text-primary-foreground opacity-0 focus:pointer-events-auto focus:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {words.toBar}
        </a>
      )}
    </div>
  );
}

/** What to do with the houses put aside, at the thumb while the list is there. */
export function KeepBar({
  agency: site,
  wish,
  first,
  hasForm = true,
}: {
  agency: Pick<Agency, "base" | "booking" | "copy">;
  wish: Wish;
  first: string[];
  /** Whether there are houses to tick on this page. */
  hasForm?: boolean;
}) {
  const { keep: words, engine } = site.copy;
  const hasScripts = useScripts();
  const { kept, isFull } = useKept(first);
  const { arrive, leave, adults, children, dogs } = wish;
  const asked = { arrive, leave, adults, children, dogs };

  if (!hasScripts) {
    if (!hasForm) return null;
    return (
      <form
        id={formId}
        method="get"
        action={toHref(site, "/side-by-side")}
        className="px-4 pb-12 md:px-8 xl:px-20"
      >
        <div className="mx-auto max-w-7xl">
          {[...new URLSearchParams(toQuery(asked))].map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <button className={getButtonClass({ size: "lg" })}>
            {words.compare}
          </button>
        </div>
      </form>
    );
  }

  const isOne = kept.length === 1;
  const line = isFull
    ? words.full
    : fill(isOne ? words.bar.one : words.bar.many, { count: kept.length });
  const toAsk = {
    href: toHref(site, "/ask", asked, kept),
    label: site.booking.kind === "engine" ? engine.askNow : words.askNow,
  };
  const toSide = {
    href: toHref(site, "/side-by-side", asked, kept),
    label: words.compare,
  };
  const [main, other] = isOne ? [toAsk] : [toSide, toAsk];

  return (
    <div
      id={barId}
      className={cn(
        "pointer-events-none sticky bottom-0 z-20 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 xl:px-20",
        // What gets the focus scrolls to above the bar and not under it.
        kept.length > 0 &&
          "[html:has(&)]:scroll-pb-44 sm:[html:has(&)]:scroll-pb-28",
      )}
    >
      <p role="status" className="sr-only">
        {kept.length > 0 && line}
      </p>
      {kept.length > 0 && (
        <div className="pointer-events-auto mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border bg-popover p-3 ps-4 text-popover-foreground shadow-(--shadow) transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 motion-safe:starting:translate-y-4 starting:opacity-0">
          <p aria-hidden className="text-base font-medium">
            {line}
          </p>
          <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
            {other && (
              <SiteLink
                href={other.href}
                className={getButtonClass({
                  variant: "outline",
                  className: "min-h-11",
                })}
              >
                {other.label}
              </SiteLink>
            )}
            <SiteLink
              href={main.href}
              className={getButtonClass({ className: "min-h-11" })}
            >
              {main.label}
            </SiteLink>
          </div>
        </div>
      )}
    </div>
  );
}
