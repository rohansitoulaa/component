import type {
  ComponentProps,
  CSSProperties,
  ElementType,
  MouseEvent,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface PaginationProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** The page that is open, counted from 1. */
  page: number;
  /** How many there are. With one or none, nothing shows. */
  pages: number;
  /** The address of a page. */
  getHref: (page: number) => string;
  /** Opens the page without leaving this one. Links in a new tab still work. */
  onPageChange?: (page: number) => void;
  /** How many show on each side of the open one. */
  siblings?: 1 | 2;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** The words, for another language. */
  labels?: Partial<typeof words>;
}

const words = {
  nav: "Pages",
  previous: "Previous",
  next: "Next",
  page: (page: string) => `Page ${page}`,
  summary: (page: string, pages: string) => `Page ${page} of ${pages}`,
};

/** The room it needs before all the numbers show. */
const rooms = {
  small: {
    numbers: "hidden @xl:flex",
    summary: "@xl:hidden",
    word: "hidden @xl:inline",
    step: "@xl:w-auto @xl:px-3",
  },
  large: {
    numbers: "hidden @3xl:flex",
    summary: "@3xl:hidden",
    word: "hidden @3xl:inline",
    step: "@3xl:w-auto @3xl:px-3",
  },
};

const box =
  "inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold whitespace-nowrap tabular-nums select-none pointer-coarse:h-11";
const pressable =
  "cursor-pointer touch-manipulation transition-[background-color,color,scale] duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground active:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-colors motion-reduce:duration-150";

export function Pagination({
  page,
  pages,
  getHref,
  onPageChange,
  siblings = 1,
  linkComponent: Link = "a",
  labels,
  className,
  style,
  ...props
}: PaginationProps) {
  const text = { ...words, ...labels };
  const last = Math.max(0, Math.floor(pages) || 0);
  if (last < 2) return null;

  const open = Math.min(Math.max(1, Math.floor(page) || 1), last);
  const write = (each: number) => each.toLocaleString("en");
  const digits = write(last).length;
  const room = rooms[siblings === 1 && digits < 4 ? "small" : "large"];

  function getLink(target: number) {
    return {
      href: getHref(target),
      onClick:
        onPageChange &&
        ((event: MouseEvent) => {
          // A new tab or window is up to the browser.
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          // Somebody else has dealt with it, such as a page that asks first.
          if (event.defaultPrevented) return;
          event.preventDefault();
          if (target !== open) onPageChange(target);
        }),
    };
  }

  function renderStep(target: number, word: string, icon: ReactNode) {
    const isPrevious = target < open;
    const isOff = target < 1 || target > last;
    return (
      <Link
        // It stays the same element at the ends, so the focus stays too. It leads
        // to the open page then, because Next's Link can't be without an address.
        {...(isOff
          ? { ...getLink(open), "aria-disabled": true, tabIndex: -1 }
          : { ...getLink(target), rel: isPrevious ? "prev" : "next" })}
        className={cn(
          box,
          "w-10 shrink-0 gap-1.5 pointer-coarse:w-11",
          room.step,
          isOff
            ? "pointer-events-none text-muted-foreground opacity-50 outline-none"
            : pressable,
        )}
      >
        {isPrevious && icon}
        <span className={cn("sr-only", room.word.replace("hidden ", ""))}>
          {word}
        </span>
        {!isPrevious && icon}
      </Link>
    );
  }

  return (
    <nav
      aria-label={text.nav}
      {...props}
      style={
        { "--page": `calc(${digits}ch + 1.25rem)`, ...style } as CSSProperties
      }
      className={cn("@container w-full min-w-0", className)}
    >
      <div className="flex items-center justify-between gap-2">
        {renderStep(open - 1, text.previous, <Arrow d="M12 5 7 10l5 5" />)}
        <p className={cn("text-sm font-semibold tabular-nums", room.summary)}>
          {text.summary(write(open), write(last))}
        </p>
        <ol className={cn("items-center gap-1", room.numbers)}>
          {getSlots(open, last, siblings).map((slot, index) => (
            <li key={slot ?? `gap-${index}`}>
              {slot === undefined ? (
                <span
                  className={cn(
                    box,
                    "min-w-[max(2.5rem,var(--page))] text-muted-foreground",
                  )}
                >
                  <span aria-hidden>…</span>
                </span>
              ) : (
                <Link
                  {...getLink(slot)}
                  aria-label={text.page(write(slot))}
                  aria-current={slot === open ? "page" : undefined}
                  className={cn(
                    box,
                    pressable,
                    "min-w-[max(2.5rem,var(--page))]",
                    slot === open &&
                      "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground active:bg-primary forced-colors:border",
                  )}
                >
                  {write(slot)}
                </Link>
              )}
            </li>
          ))}
        </ol>
        {renderStep(open + 1, text.next, <Arrow d="m8 5 5 5-5 5" />)}
      </div>
    </nav>
  );
}

function Arrow({ d }: { d: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 rtl:-scale-x-100"
    >
      <path d={d} />
    </svg>
  );
}

/** First, last and those around the open one. A gap is undefined. There are
    always as many, so nothing moves from under the mouse, and a gap never
    stands in for a single page. */
function getSlots(open: number, last: number, siblings: number) {
  const run = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);
  const most = 2 * siblings + 5;
  if (last <= most) return run(1, last);
  const edge = most - 2;
  if (open <= edge - siblings) return [...run(1, edge), undefined, last];
  if (open > last - edge + siblings) {
    return [1, undefined, ...run(last - edge + 1, last)];
  }
  return [
    1,
    undefined,
    ...run(open - siblings, open + siblings),
    undefined,
    last,
  ];
}
