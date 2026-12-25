"use client";

import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
} from "react";
import { cn } from "@/lib/utils";

export type Breadcrumb = { label: string; href: string };

export interface BreadcrumbsProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** From the start of the site to the page that is open, which comes last. */
  items: readonly Breadcrumb[];
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** What stands between two of them. */
  separator?: "chevron" | "slash";
  /** Names the trail for screen readers. */
  label?: string;
  /** What screen readers hear on the button that shows the folded ones. */
  moreLabel?: string;
}

export function Breadcrumbs({
  items,
  linkComponent: Link = "a",
  separator = "chevron",
  label = "Where you are",
  moreLabel = "Show the whole path",
  className,
  ref,
  ...props
}: BreadcrumbsProps) {
  const nav = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  /** The first one that comes after the fold, or none without a fold. */
  const [resume, setResume] = useState(0);
  const path = items.map(({ href }) => href).join("\n");
  /** The path that somebody unfolded. Another page starts folded again. */
  const [unfolded, setUnfolded] = useState<string>();
  const isWhole = unfolded === path;
  useImperativeHandle(ref, () => nav.current as HTMLElement, []);

  useLayoutEffect(() => {
    const element = nav.current;
    const measured = ruler.current;
    if (!element || !measured) return;
    const measure = () => {
      const [more, ...widths] = [...measured.children].map(
        (each) => each.getBoundingClientRect().width,
      );
      const room = element.clientWidth;
      const all = widths.reduce((sum, width) => sum + width, 0);
      if (widths.length < 3 || all <= room) return setResume(0);
      // The first, the fold and the last stay. From the end, what still fits.
      let next = widths.length - 1;
      let used = widths[0] + more + widths[next];
      while (next > 2 && used + widths[next - 1] <= room) {
        next -= 1;
        used += widths[next];
      }
      setResume(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(measured);
    return () => observer.disconnect();
  }, [path, separator]);

  function unfold() {
    // The button goes away, so the focus goes to the first one it was hiding.
    setUnfolded(path);
    requestAnimationFrame(() => {
      nav.current
        ?.querySelector<HTMLElement>("li:nth-child(2) > a")
        ?.focus({ preventScroll: true });
    });
  }

  const link =
    "min-w-0 rounded-sm underline-offset-4 transition-colors duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:py-3";
  const name = isWhole
    ? "wrap-anywhere"
    : "truncate noscript:whitespace-normal";
  const isFolded = resume > 0 && resume < items.length && !isWhole;

  return (
    <nav
      aria-label={label}
      {...props}
      ref={nav}
      className={cn("relative w-full min-w-0 text-left text-sm", className)}
    >
      <ol
        className={cn(
          "flex min-h-8 items-center pointer-coarse:min-h-11 noscript:flex-wrap",
          isWhole && "flex-wrap",
        )}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          if (isFolded && index === 1) {
            return (
              <li key="more" className="flex shrink-0 items-center">
                <button
                  type="button"
                  aria-label={moreLabel}
                  aria-expanded={false}
                  onClick={unfold}
                  className="relative inline-flex h-7 w-8 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:bg-accent motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-2"
                >
                  <More />
                </button>
                <Separator kind={separator} />
              </li>
            );
          }
          if (isFolded && index < resume && index > 0) return null;
          return (
            <li
              key={item.href}
              className={cn(
                "flex min-w-0 items-center",
                // A long name of this page gives way before the way back does.
                isLast
                  ? "shrink"
                  : isFolded
                    ? "max-w-[45%] shrink-0"
                    : items.length === 2 && !isWhole
                      ? "max-w-[60%] shrink-0"
                      : "",
              )}
            >
              {isLast ? (
                <Link
                  href={item.href}
                  aria-current="page"
                  title={isWhole ? undefined : item.label}
                  className={cn(link, name, "font-semibold")}
                >
                  {item.label}
                </Link>
              ) : (
                <>
                  <Link
                    href={item.href}
                    title={isWhole ? undefined : item.label}
                    className={cn(
                      link,
                      name,
                      "text-muted-foreground hover:text-foreground hover:underline active:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                  <Separator kind={separator} />
                </>
              )}
            </li>
          );
        })}
      </ol>
      {/* How wide each would be, to know what fits. */}
      <span
        aria-hidden
        inert
        className="pointer-events-none invisible absolute inset-x-0 top-0 block h-0 overflow-hidden whitespace-nowrap select-none"
      >
        <span ref={ruler} className="inline-flex">
          <span className="flex shrink-0 items-center">
            <span className="w-8" />
            <Separator kind={separator} />
          </span>
          {items.map((item, index) => (
            <span
              key={item.href}
              // Not as text of the page: it is there once already.
              data-name={item.label}
              className={cn(
                "flex shrink-0 items-center before:content-[attr(data-name)]",
                index === items.length - 1 && "font-semibold",
              )}
            >
              {index < items.length - 1 && <Separator kind={separator} />}
            </span>
          ))}
        </span>
      </span>
    </nav>
  );
}

function Separator({ kind }: { kind: "chevron" | "slash" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mx-1 size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
    >
      <path d={kind === "chevron" ? "m6 4 4 4-4 4" : "M9.5 3.5l-3 9"} />
    </svg>
  );
}

function More() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className="size-4">
      <circle cx="3" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="13" cy="8" r="1.25" />
    </svg>
  );
}
