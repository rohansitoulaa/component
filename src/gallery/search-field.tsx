"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { preloadDemos } from "./demo";
import { inputClass } from "./styles";

/** The pages that show results of their own, and what is searched there. */
const searches: Record<string, string> = {
  "/": "Search components",
  "/icons/collection": "Search icons",
};

/** Keeps the page and its other parameters when it has its own results. */
function toHref(query: string) {
  const { pathname, search } = window.location;
  const isOwn = pathname in searches;
  const params = new URLSearchParams(isOwn ? search : "");
  if (query) params.set("q", query);
  else params.delete("q");
  const path = isOwn ? pathname : "/";
  return params.size > 0 ? `${path}?${params}` : path;
}

/**
 * Filters the home grid or the icon collection while you type. From any other
 * page, typing opens the home grid with the search applied.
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
  const hasResults = pathname in searches;
  const label = searches[pathname] ?? searches["/"];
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
      hasResults && !travelled.current && document.activeElement === field;

    if (opening.current && typing) {
      // Letters typed while the grid was opening win over the address.
      window.history.replaceState(null, "", toHref(field.value));
    } else if (!typing) {
      field.value = query;
    }
    opening.current = false;
    travelled.current = false;
  }, [query, pathname, hasResults]);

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
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        defaultValue={query}
        onFocus={() => preloadDemos(demos)}
        onChange={(event) => {
          const href = toHref(event.target.value);
          travelled.current = false;
          if (hasResults) {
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
