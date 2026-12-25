"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { preloadDemos } from "./demo";
import { inputClass } from "./styles";

function toHref(query: string) {
  return query ? `/?q=${encodeURIComponent(query)}` : "/";
}

/**
 * Filters the home grid while you type. From any other page, typing opens the
 * grid with the search applied.
 */
export function SearchField({
  demos,
}: {
  /** The names of what a search shows live. */
  demos: string[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const query = useSearchParams().get("q") ?? "";
  /** The grid is on its way, after the first letter on another page. */
  const opening = useRef(false);
  /** The address changed through Back or Forward. */
  const travelled = useRef(false);

  useEffect(() => {
    function onPopState() {
      travelled.current = true;
      opening.current = false;
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Follow the address when it changes from outside: a link, Back or Forward.
  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const typing =
      onHome && !travelled.current && document.activeElement === field;

    if (opening.current && typing) {
      // Letters typed while the grid was opening win over the address.
      window.history.replaceState(null, "", toHref(field.value));
    } else if (!typing) {
      field.value = query;
    }
    opening.current = false;
    travelled.current = false;
  }, [query, pathname, onHome]);

  return (
    <form
      role="search"
      className="min-w-0 grow"
      onSubmit={(event) => event.preventDefault()}
    >
      <input
        ref={input}
        id="search"
        type="search"
        name="q"
        aria-label="Search components"
        placeholder="Search components"
        autoComplete="off"
        defaultValue={query}
        onFocus={() => preloadDemos(demos)}
        onChange={(event) => {
          const href = toHref(event.target.value);
          travelled.current = false;
          if (onHome) {
            window.history.replaceState(null, "", href);
          } else if (!opening.current) {
            opening.current = true;
            router.push(href);
          }
        }}
        className={cn(inputClass, "w-full max-w-md")}
      />
    </form>
  );
}
