"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type HeaderFullscreenLink = {
  label: ReactNode;
  href: string;
  /** The page the reader is on. */
  current?: boolean;
  /** An `<img>`, shown beside the links on wide screens while this one is pointed at. */
  image?: ReactNode;
};

export interface HeaderFullscreenProps extends Omit<
  ComponentProps<"header">,
  "children"
> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** Three to six, one or two words each. */
  links: readonly HeaderFullscreenLink[];
  /** The one thing to do. It stays in the bar. */
  action?: { label: ReactNode; href: string };
  /** A line under the links that is true today. */
  footnote?: ReactNode;
  /** Where the menu opens from. */
  origin?: "button" | "top";
  /** The ground of the open menu. */
  tone?: "dark" | "light";
  /** The words in the bar: light ones for a dark picture, or dark ones. */
  barTone?: "dark" | "light";
  openLabel?: string;
  closeLabel?: string;
  /** What screen readers call the menu. */
  navLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/* The class is for projects that set the mode with one. */
const tones = {
  dark: "dark [color-scheme:dark]",
  light: "light [color-scheme:light]",
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const bar =
  "mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-4 py-2 lg:min-h-20";

export function HeaderFullscreen({
  logo,
  homeHref = "/",
  links,
  action,
  footnote,
  origin = "button",
  tone = "dark",
  barTone = "dark",
  openLabel = "Menu",
  closeLabel = "Close",
  navLabel = "Menu",
  linkComponent: Link = "a",
  className,
  ...props
}: HeaderFullscreenProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);
  /** The middle of the button, where the circle starts. */
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [pointed, setPointed] = useState<number>();

  // The browser's Back changes the page under it.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    addEventListener("popstate", close);
    return () => removeEventListener("popstate", close);
  }, [open]);

  const start = Math.max(
    links.findIndex(({ current }) => current),
    0,
  );
  const current = pointed ?? start;
  // A link without a picture of its own shows the first one.
  const shown = links[current]?.image
    ? current
    : links.findIndex(({ image }) => image);
  const hasImages = links.some(({ image }) => image);

  function change(next: boolean) {
    if (next) {
      const box = trigger.current?.getBoundingClientRect();
      if (box) {
        setCenter({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
      }
      setPointed(undefined);
    }
    setOpen(next);
  }

  const name = (
    <Link
      href={homeHref}
      onClick={() => setOpen(false)}
      className={cn(
        "flex min-h-11 min-w-0 items-center rounded-sm text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere",
        focusRing,
      )}
    >
      <span className="min-w-0">{logo}</span>
    </Link>
  );
  const book = action && (
    <Link
      href={action.href}
      onClick={() => setOpen(false)}
      className={getButtonClass({ className: "h-11" })}
    >
      {action.label}
    </Link>
  );
  // As wide as the longer word, so nothing in the bar moves when it opens.
  const toggle = getButtonClass({
    variant: "ghost",
    className: "-mr-2 grid h-11 px-3 *:col-start-1 *:row-start-1",
  });

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <header
        {...props}
        className={cn(
          "absolute inset-x-0 top-0 z-30 px-4 text-foreground md:px-8 xl:px-20",
          // Without scripts the links are out, and nothing lies under them.
          "noscript:relative noscript:bg-background",
          tones[barTone],
          className,
        )}
      >
        <div className={bar}>
          {name}
          <div className="flex shrink-0 items-center gap-2">
            {book}
            <button
              ref={trigger}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              // It turns the menu round, so a quick second press counts too.
              onClick={() => change(!open)}
              className={cn(toggle, "noscript:hidden")}
            >
              <span>{openLabel}</span>
              <span aria-hidden className="invisible">
                {closeLabel}
              </span>
            </button>
          </div>
        </div>
        <noscript>
          {/* The menu opens with a script, so here are its links. */}
          <nav aria-label={navLabel} className="mx-auto max-w-7xl pb-4">
            <ul className="flex flex-wrap gap-x-6">
              {links.map(({ label, href, current }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-sm text-lg font-semibold wrap-anywhere decoration-primary decoration-2 underline-offset-4 hover:underline",
                      current && "underline",
                      focusRing,
                    )}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </noscript>
      </header>

      <Dialog.Portal>
        <Dialog.Popup
          aria-label={navLabel}
          // The links come first, not the bar that was there already.
          finalFocus={trigger}
          initialFocus={() => first.current?.querySelector("a")}
          style={
            {
              "--x": origin === "button" ? `${center.x}px` : "50%",
              "--y": origin === "button" ? `${center.y}px` : "-10vmax",
            } as CSSProperties
          }
          className={cn(
            "group fixed inset-0 z-50 h-dvh overflow-y-auto overscroll-contain bg-background text-foreground outline-none [clip-path:circle(hypot(100vw,115vh)_at_var(--x)_var(--y))] [scrollbar-gutter:auto]",
            // On its way out, presses go to the button in the page.
            "data-closed:pointer-events-none",
            "transition-[clip-path,opacity] duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] data-starting-style:[clip-path:circle(0px_at_var(--x)_var(--y))] data-ending-style:duration-250 data-ending-style:[clip-path:circle(0px_at_var(--x)_var(--y))]",
            "motion-reduce:[clip-path:none]! motion-reduce:duration-150 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
            tones[tone],
          )}
        >
          <div className="relative flex min-h-full flex-col px-4 md:px-8 xl:px-20">
            {hasImages && (
              <div
                aria-hidden
                className="absolute inset-y-0 right-0 left-[calc(50%+4rem)] hidden bg-muted lg:block"
              >
                <div className="sticky top-0 h-dvh overflow-hidden [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                  {links.map(({ image }, index) => (
                    <div
                      key={index}
                      className={cn(
                        "absolute inset-0 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                        index !== shown && "opacity-0",
                      )}
                    >
                      {image}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="sticky top-0 z-10 -mx-4 bg-background px-4 md:-mx-8 md:px-8 lg:bg-transparent xl:-mx-20 xl:px-20">
              <div className={bar}>
                {name}
                <div className="flex shrink-0 items-center gap-2">
                  {book}
                  <button
                    type="button"
                    onClick={() => change(false)}
                    className={cn(
                      toggle,
                      hasImages &&
                        "lg:bg-background lg:hover:bg-accent lg:hover:text-accent-foreground",
                    )}
                  >
                    <span>{closeLabel}</span>
                    <span aria-hidden className="invisible">
                      {openLabel}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mx-auto flex w-full max-w-7xl grow flex-col justify-end pt-8 pb-8 lg:justify-between lg:pt-12 lg:pb-16">
              <nav aria-label={navLabel} className="lg:my-auto">
                <ul>
                  {links.map(({ label, href, current }, index) => (
                    <li
                      key={href}
                      ref={index === start ? first : undefined}
                      // One after the other on the way in, together on the way out.
                      style={
                        { "--late": `${80 + index * 40}ms` } as CSSProperties
                      }
                      className="transition-[opacity,translate] delay-(--late) duration-300 ease-(--ease) group-data-ending-style:delay-0 group-data-starting-style:translate-y-4 group-data-starting-style:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150"
                    >
                      <Link
                        href={href}
                        aria-current={current ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        onPointerEnter={() => setPointed(index)}
                        onFocus={() => setPointed(index)}
                        className={cn(
                          "inline-block max-w-full rounded-md py-1.5 text-5xl leading-none font-bold tracking-[-0.03em] wrap-anywhere decoration-primary decoration-4 underline-offset-8 lg:max-w-[calc(50%+1rem)] lg:py-2 lg:text-6xl lg:leading-none xl:text-7xl xl:leading-none [@media(hover:hover)]:hover:text-primary",
                          current && "underline",
                          focusRing,
                        )}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              {footnote && (
                <p className="mt-8 max-w-sm text-lg text-pretty wrap-anywhere tabular-nums xl:text-xl">
                  {footnote}
                </p>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
