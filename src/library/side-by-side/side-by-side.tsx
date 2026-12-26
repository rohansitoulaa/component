"use client";

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type SideBySideItem = {
  id: string;
  /** Plain text, because it also names the buttons. */
  name: string;
  href?: string;
  /** An `<img>`, cropped to 4:3. */
  image?: ReactNode;
  /** The address of the page without this one. It works without scripts. */
  removeHref?: string;
};

export type SideBySideRow = {
  label: ReactNode;
  /** One for each thing, in the same order. A missing one says so. */
  values: readonly ReactNode[];
  /** The row that counts most, such as the price. It is larger. */
  strong?: boolean;
  /** Whether they are the same. It is worked out for text and numbers, so say it for anything else. */
  same?: boolean;
};

export interface SideBySideProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** Without one, pass `aria-label`. */
  title?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  description?: ReactNode;
  /** One to three. */
  items: readonly SideBySideItem[];
  rows: readonly SideBySideRow[];
  /** Over the rows that are the same, which are folded away. */
  sameLabel?: ReactNode;
  /** Where a value is missing. */
  missingLabel?: ReactNode;
  /** Shown while there is only one. */
  more?: { label: ReactNode; href: string };
  /** Under it all, such as a button that asks for these. */
  actions?: ReactNode;
  /** Puts a button on each. It wins over `removeHref`. */
  onRemove?: (id: string) => void;
  getRemoveLabel?: (name: string) => string;
  removeText?: ReactNode;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const isMissing = (value: ReactNode) =>
  value === undefined || value === null || value === "";

function isSame({ values, same }: SideBySideRow, count: number) {
  if (same !== undefined || count < 2) return same ?? false;
  const all = Array.from({ length: count }, (_, at) => values[at]);
  if (all.every(isMissing)) return true;
  return all.every(
    (value) => ["string", "number"].includes(typeof value) && value === all[0],
  );
}

export function SideBySide({
  title,
  headingLevel = 2,
  description,
  items,
  rows,
  sameLabel = items.length === 2 ? "The same in both" : "The same in all three",
  missingLabel = "Not said",
  more,
  actions,
  onRemove,
  getRemoveLabel = (name) => `Take out ${name}`,
  removeText = "Take out",
  linkComponent: Link = "a",
  className,
  ...props
}: SideBySideProps) {
  const Heading = `h${headingLevel}` as const;
  const box = useRef<HTMLElement>(null);
  /** Which one was just taken out by its button. */
  const removed = useRef<number>(undefined);

  // The button is gone along with its thing, so the next one gets the focus.
  useLayoutEffect(() => {
    const at = removed.current;
    if (at === undefined) return;
    removed.current = undefined;
    if (document.activeElement && document.activeElement !== document.body) {
      return;
    }
    const buttons =
      box.current?.querySelectorAll<HTMLElement>("[data-remove]") ?? [];
    (buttons[Math.min(at, buttons.length - 1)] ?? box.current)?.focus();
  }, [items.length]);

  const show = (value: ReactNode) =>
    isMissing(value) ? (
      <span className="text-base font-normal text-muted-foreground">
        {missingLabel}
      </span>
    ) : (
      value
    );
  const same = rows.filter((row) => isSame(row, items.length));
  const different = rows.filter((row) => !same.includes(row));

  return (
    <section
      {...props}
      ref={box}
      tabIndex={-1}
      className={cn(
        "@container w-full min-w-0 text-base text-foreground outline-none",
        className,
      )}
    >
      {title && (
        <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere @2xl:text-4xl">
          {title}
        </Heading>
      )}
      {description && (
        <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground">
          {description}
        </p>
      )}
      {/* On a phone every row is a small list with all names in it. The roles
          are said again, because a table that is laid out loses them. */}
      <table
        role="table"
        className={cn(
          "w-full table-fixed border-collapse text-start @max-2xl:block",
          (title || description) && "mt-6 @2xl:mt-8",
        )}
      >
        <colgroup className="@max-2xl:hidden">
          <col className="w-32 @4xl:w-48" />
        </colgroup>
        <thead role="rowgroup" className="@max-2xl:block">
          <tr role="row" className="align-top @max-2xl:block">
            <td role="cell" className="@max-2xl:hidden" />
            {items.map(({ id, name, href, image, removeHref }, index) => (
              <th
                key={id}
                role="columnheader"
                scope="col"
                className="text-start font-normal @max-2xl:flex @max-2xl:items-center @max-2xl:gap-3 @max-2xl:pb-3 @2xl:ps-6 @2xl:pb-4"
              >
                {image && (
                  <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted @max-2xl:w-20 @max-2xl:shrink-0 @2xl:mb-3 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                    {image}
                  </div>
                )}
                <div className="flex min-w-0 grow items-center justify-between gap-x-4 @2xl:block">
                  <span className="min-w-0 text-lg leading-snug font-semibold text-balance wrap-anywhere @2xl:text-xl">
                    {href ? (
                      <Link href={href} className={textLink}>
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </span>
                  {onRemove ? (
                    <button
                      type="button"
                      data-remove
                      aria-label={getRemoveLabel(name)}
                      onClick={() => {
                        removed.current = index;
                        onRemove(id);
                      }}
                      className={removeClass}
                    >
                      {removeText}
                    </button>
                  ) : (
                    removeHref && (
                      <Link
                        href={removeHref}
                        data-remove
                        aria-label={getRemoveLabel(name)}
                        className={removeClass}
                      >
                        {removeText}
                      </Link>
                    )
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="@max-2xl:block">
          {different.map(({ label, values, strong }, index) => (
            <tr
              key={index}
              role="row"
              className="border-t border-border align-top @max-2xl:block @max-2xl:py-3"
            >
              <th
                role="rowheader"
                scope="row"
                className="text-start font-semibold wrap-anywhere @max-2xl:block @2xl:py-3"
              >
                {label}
              </th>
              {items.map(({ id, name }, at) => (
                <td
                  key={id}
                  role="cell"
                  className="@max-2xl:mt-1 @max-2xl:grid @max-2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @max-2xl:items-baseline @max-2xl:gap-x-4 @2xl:py-3 @2xl:ps-6"
                >
                  {items.length > 1 && (
                    // Screen readers say the column's name already.
                    <span
                      aria-hidden
                      className="wrap-anywhere text-muted-foreground @2xl:hidden"
                    >
                      {name}
                    </span>
                  )}
                  <span
                    className={cn(
                      "min-w-0 text-pretty wrap-anywhere tabular-nums",
                      strong && "text-xl leading-snug font-semibold",
                      items.length === 1 && "@max-2xl:col-span-2",
                    )}
                  >
                    {show(values[at])}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {same.length > 0 && (
        <details className="group border-t border-border">
          <summary className="-mx-2 flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-2 font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 decoration-1 underline-offset-4 wrap-anywhere [summary:hover_&]:underline">
              {sameLabel}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
            >
              <path
                d="m5 7.5 5 5 5-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <dl className="pb-3">
            {same.map(({ label, values }, index) => (
              <div
                key={index}
                className="gap-x-4 py-2 @max-2xl:grid @max-2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:flex @2xl:gap-x-6"
              >
                <dt className="wrap-anywhere text-muted-foreground @2xl:w-32 @2xl:shrink-0 @4xl:w-48">
                  {label}
                </dt>
                <dd className="min-w-0 text-pretty wrap-anywhere">
                  {show(values[0])}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {items.length === 1 && more && (
        <p className="mt-4">
          <Link
            href={more.href}
            className={cn(
              textLink,
              "inline-flex min-h-11 items-center underline",
            )}
          >
            {more.label}
          </Link>
        </p>
      )}
      {actions && <div className="mt-6 @2xl:mt-8">{actions}</div>}
    </section>
  );
}

const textLink =
  "rounded-sm decoration-1 underline-offset-4 hover:underline hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const removeClass =
  "flex min-h-11 w-fit shrink-0 cursor-pointer touch-manipulation items-center rounded-lg text-base whitespace-nowrap text-muted-foreground underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
