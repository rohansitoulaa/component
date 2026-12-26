"use client";

import {
  useId,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes table-breathe { 50% { opacity: 0.5 } }
`;

const densities = {
  comfortable: "[--row:3.25rem]",
  compact: "[--row:2.5rem] pointer-coarse:[--row:2.75rem]",
};

/** How long the grey bars are, so a loading table looks like a table. */
const parts = ["72%", "54%", "86%", "63%", "78%"];

export type TableColumn<Row> = {
  /** Its name in `sort`. Also the field it shows, when there is no `cell`. */
  key: string;
  header: ReactNode;
  /** What a cell shows. */
  cell?: (row: Row) => ReactNode;
  /** Makes the header a button that sorts by this. True takes the field itself. */
  sortBy?: true | ((row: Row) => string | number | Date | null | undefined);
  /** Lines the figures up on the right, and sorts the largest first. */
  numeric?: boolean;
  /** Its width, such as "8rem". Set it to keep the columns still while rows come in. */
  width?: string;
};

export type TableSort = { key: string; direction: "ascending" | "descending" };

export interface TableProps<Row> extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** What the table holds, for screen readers. It isn't shown. */
  label: string;
  /** The columns, in order. The first one names the row, and stays in view. */
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  /** What makes a row that row, such as its id. */
  getRowId: (row: Row) => string;
  /** The name of a row, for the screen reader's words on its checkbox. */
  getRowLabel?: (row: Row) => string;
  /** The sorting, when the parent keeps it. Null is the order of `rows`. */
  sort?: TableSort | null;
  /** The sorting it starts with. */
  defaultSort?: TableSort | null;
  /** Called with the new sorting. */
  onSortChange?: (sort: TableSort) => void;
  /** Turn it off when the server sorts, or when `rows` is one page of many. */
  sortRows?: boolean;
  /** The language the words are sorted in. */
  locale?: string;
  /** The ids of the chosen rows. With this or `onSelectedChange`, rows have a checkbox. */
  selected?: readonly string[];
  /** Called with the ids of the chosen rows. Shift chooses a whole run. */
  onSelectedChange?: (ids: string[]) => void;
  /** What can be done with the chosen rows: one or two small buttons. While there are any, their count and these stand in the header row. */
  chosenActions?: (ids: string[]) => ReactNode;
  /** What can be done with a row, at its end, such as a Menu. */
  rowAction?: (row: Row) => ReactNode;
  /** Left out, it is empty when there are no rows. Loading keeps rows that are there. */
  state?: "ready" | "loading" | "empty" | "error";
  /** How many grey rows stand in while the first ones load. */
  loadingRows?: number;
  /** What shows without rows, such as an Empty State. */
  empty?: ReactNode;
  /** What went wrong. */
  error?: ReactNode;
  /** Shows a button that tries again. */
  onRetry?: () => void;
  /** How tall a row is. */
  density?: "comfortable" | "compact";
  /** From this height on the rows scroll under the header, such as "24rem". */
  maxHeight?: string;
  /** The words of the table itself, for another language. */
  labels?: Partial<typeof words>;
  /** Styles the box around the table. */
  className?: string;
}

const words = {
  selectAll: "Choose all rows",
  selectRow: (name: string) => `Choose ${name}`,
  selectNone: "Choose none",
  chosen: (count: number) => `${count} chosen`,
  actions: "Actions",
  loading: "Loading",
  empty: "No rows",
  error: "The rows didn't load.",
  retry: "Try again",
};

export function Table<Row>({
  label,
  columns,
  rows,
  getRowId,
  getRowLabel = getRowId,
  sort,
  defaultSort = null,
  onSortChange,
  sortRows = true,
  locale = "en",
  selected,
  onSelectedChange,
  chosenActions,
  rowAction,
  state,
  loadingRows = 5,
  empty,
  error,
  onRetry,
  density = "comfortable",
  maxHeight,
  labels,
  className,
  style,
  ref,
  ...props
}: TableProps<Row>) {
  const box = useRef<HTMLDivElement>(null);
  const [ownSort, setOwnSort] = useState(defaultSort);
  const [ownSelected, setOwnSelected] = useState<readonly string[]>([]);
  /** Whether there is more to see sideways or below. */
  const [scrolls, setScrolls] = useState(false);
  /** The last row that was chosen by itself, where a run starts. */
  const anchor = useRef<string>(undefined);
  useImperativeHandle(ref, () => box.current as HTMLDivElement, []);

  const text = { ...words, ...labels };
  const order = sort === undefined ? ownSort : sort;
  const chosen = new Set(selected ?? ownSelected);
  const canChoose = selected !== undefined || onSelectedChange !== undefined;
  const now = state ?? (rows.length > 0 ? "ready" : "empty");
  const isWaiting = now === "loading" && rows.length === 0;
  const showsRows = rows.length > 0 && (now === "ready" || now === "loading");
  const shown = !showsRows
    ? []
    : sortRows && order
      ? sortBy(rows, columns, order, locale)
      : rows;
  const span = columns.length + Number(canChoose) + Number(!!rowAction);
  const ids = shown.map(getRowId);
  const count = ids.filter((id) => chosen.has(id)).length;
  const hasBar = canChoose && chosenActions !== undefined && chosen.size > 0;
  /** Whether the focus is on one of the buttons for the chosen rows. */
  const inBar = useRef(false);

  // They go when nothing is chosen any more, so the focus goes to the table.
  useEffect(() => {
    if (hasBar || !inBar.current) return;
    inBar.current = false;
    box.current?.focus({ preventScroll: true });
  }, [hasBar]);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const check = () => {
      setScrolls(
        element.scrollWidth > element.clientWidth + 1 ||
          element.scrollHeight > element.clientHeight + 1,
      );
    };
    const observer = new ResizeObserver(check);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  function changeSort({ key, numeric }: TableColumn<Row>) {
    const first = numeric ? "descending" : "ascending";
    const other = numeric ? "ascending" : "descending";
    const next: TableSort = {
      key,
      direction:
        order?.key === key && order.direction === first ? other : first,
    };
    setOwnSort(next);
    onSortChange?.(next);
  }

  function changeSelected(next: Set<string>) {
    setOwnSelected([...next]);
    onSelectedChange?.([...next]);
  }

  function choose(id: string, on: boolean, run: boolean) {
    const from =
      anchor.current === undefined ? -1 : ids.indexOf(anchor.current);
    const to = ids.indexOf(id);
    const next = new Set(chosen);
    const range =
      run && from >= 0
        ? ids.slice(Math.min(from, to), Math.max(from, to) + 1)
        : [id];
    for (const each of range) {
      if (on) next.add(each);
      else next.delete(each);
    }
    anchor.current = id;
    changeSelected(next);
  }

  function chooseAll() {
    const next = new Set(chosen);
    for (const id of ids) {
      if (count === ids.length) next.delete(id);
      else next.add(id);
    }
    changeSelected(next);
  }

  // The first column stays while the rest scrolls under it. The checkbox does
  // too, where that leaves enough room for the rest.
  const held = cn(
    "sticky left-0 z-10 bg-inherit rtl:right-0 rtl:left-auto",
    canChoose && "@lg:left-12 @lg:rtl:right-12 @lg:rtl:left-auto",
    "after:pointer-events-none after:absolute after:inset-y-0 after:-end-px after:w-px after:bg-border after:opacity-0 after:transition-opacity after:duration-150 group-data-aside/table:after:opacity-100",
  );
  const heldBox =
    // One percent keeps it from getting a share of the room that is left.
    "relative w-[1%] min-w-12 bg-inherit p-0 @lg:sticky @lg:left-0 @lg:z-10 @lg:rtl:right-0 @lg:rtl:left-auto";
  const line = "border-b border-border";

  return (
    <div
      {...props}
      ref={box}
      role="region"
      aria-label={label}
      aria-busy={now === "loading" || undefined}
      // Scrolling has to work with the arrow keys too.
      tabIndex={scrolls ? 0 : -1}
      onScroll={(event) => {
        props.onScroll?.(event);
        if (event.target !== event.currentTarget) return;
        event.currentTarget.toggleAttribute(
          "data-aside",
          Math.abs(event.currentTarget.scrollLeft) > 1,
        );
      }}
      style={{ maxHeight, ...style }}
      className={cn(
        "group/table @container relative w-full min-w-0 overflow-auto overscroll-x-contain rounded-xl border border-border bg-card text-left text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        densities[density],
        className,
      )}
    >
      <style href="table" precedence="component">
        {styles}
      </style>
      {/* Read out when it changes, and not with the table. */}
      <span role="status" className="sr-only">
        {now === "loading" && text.loading}
        {now !== "loading" && hasBar && text.chosen(chosen.size)}
      </span>
      {hasBar && (
        // Lies over the header row and takes no room, so no row moves.
        <div className="sticky top-0 left-0 z-40 h-0 w-[100cqw] rtl:right-0 rtl:left-auto">
          <div
            onFocus={() => {
              inBar.current = true;
            }}
            onBlur={() => {
              inBar.current = false;
            }}
            className="flex h-11 items-center overflow-x-auto border-b border-border bg-muted ps-12 pe-1 text-sm @sm:gap-1 @sm:pe-2 whitespace-nowrap [scrollbar-width:none]"
          >
            <span aria-hidden className="font-semibold tabular-nums">
              {/* Only the number where the buttons need the room. */}
              <span className="@sm:hidden">
                {chosen.size.toLocaleString(locale)}
              </span>
              <span className="hidden @sm:inline">
                {text.chosen(chosen.size)}
              </span>
            </span>
            {/* The only way to let go of one that has no row here any more. */}
            <button
              type="button"
              aria-label={text.selectNone}
              title={text.selectNone}
              onClick={() => changeSelected(new Set())}
              className="inline-flex size-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 motion-reduce:duration-150 pointer-coarse:h-11 pointer-coarse:w-9"
            >
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="size-4"
              >
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
            {chosenActions([...chosen])}
          </div>
        </div>
      )}
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="bg-muted">
            {canChoose && (
              <th
                scope="col"
                className={cn(
                  heldBox,
                  line,
                  "sticky top-0 z-20 h-11 @lg:z-30",
                  hasBar && "z-50 @lg:z-50",
                )}
              >
                <Check
                  label={text.selectAll}
                  checked={count > 0 && count === ids.length}
                  mixed={count > 0 && count < ids.length}
                  disabled={ids.length === 0}
                  onChange={chooseAll}
                />
              </th>
            )}
            {columns.map((column, index) => {
              const isSorted = order?.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    column.sortBy
                      ? isSorted
                        ? order.direction
                        : "none"
                      : undefined
                  }
                  style={
                    column.width
                      ? { width: column.width, minWidth: column.width }
                      : undefined
                  }
                  className={cn(
                    "sticky top-0 z-20 h-11 bg-inherit px-3 font-semibold whitespace-nowrap",
                    line,
                    column.numeric && "text-end",
                    index === 0 && [held, "z-30"],
                    index === 0 && !canChoose && "ps-4",
                    index === columns.length - 1 && !rowAction && "pe-4",
                  )}
                >
                  {column.sortBy ? (
                    <button
                      type="button"
                      // Out of sight, while the names stay for the cells.
                      tabIndex={hasBar ? -1 : undefined}
                      onClick={() => changeSort(column)}
                      className={cn(
                        "relative -mx-2 inline-flex h-8 cursor-pointer touch-manipulation items-center gap-1 rounded-lg px-2 whitespace-nowrap transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-foreground/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 motion-reduce:duration-150 pointer-coarse:h-11",
                        column.numeric && "flex-row-reverse",
                      )}
                    >
                      {column.header}
                      <SortMark
                        direction={isSorted ? order.direction : undefined}
                      />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
            {rowAction && (
              <th
                scope="col"
                className={cn(
                  "sticky top-0 z-20 h-11 w-px bg-inherit pe-2",
                  line,
                )}
              >
                <span className="sr-only">{text.actions}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody
          className={cn(
            "[&>tr:last-child>*]:border-b-0",
            "transition-opacity duration-150",
            now === "loading" && showsRows && "opacity-60",
          )}
        >
          {shown.map((row, at) => {
            const id = ids[at];
            const isChosen = chosen.has(id);
            return (
              <tr
                key={id}
                data-chosen={isChosen || undefined}
                className="bg-card transition-colors duration-100 data-chosen:bg-accent data-chosen:text-accent-foreground"
              >
                {canChoose && (
                  <td className={cn(heldBox, line)}>
                    <Check
                      label={text.selectRow(getRowLabel(row))}
                      checked={isChosen}
                      onChange={(on, run) => choose(id, on, run)}
                    />
                  </td>
                )}
                {columns.map((column, index) => {
                  const Cell = index === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={column.key}
                      scope={index === 0 ? "row" : undefined}
                      className={cn(
                        "h-(--row) px-3 py-1.5 font-normal",
                        line,
                        column.numeric
                          ? "text-end whitespace-nowrap tabular-nums"
                          : "wrap-anywhere",
                        index === 0 && [
                          held,
                          "max-w-40 min-w-32 text-start font-medium @lg:max-w-64",
                        ],
                        index > 0 && !column.numeric && "min-w-28",
                        index === 0 && !canChoose && "ps-4",
                        index === columns.length - 1 && !rowAction && "pe-4",
                      )}
                    >
                      {column.cell
                        ? column.cell(row)
                        : ((row as Record<string, unknown>)[
                            column.key
                          ] as ReactNode)}
                    </Cell>
                  );
                })}
                {rowAction && (
                  <td
                    className={cn(
                      "h-(--row) w-px py-1 pe-2 text-end whitespace-nowrap",
                      line,
                    )}
                  >
                    {rowAction(row)}
                  </td>
                )}
              </tr>
            );
          })}
          {isWaiting &&
            Array.from({ length: loadingRows }, (_, at) => (
              <tr key={at} aria-hidden className="bg-card">
                {canChoose && <td className={cn(heldBox, line)} />}
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    className={cn(
                      "h-(--row) px-3 py-1.5",
                      line,
                      index === 0 && [held, "min-w-32"],
                      index === 0 && !canChoose && "ps-4",
                    )}
                  >
                    <span
                      style={
                        {
                          "--part": column.numeric
                            ? "3rem"
                            : parts[(at + index) % parts.length],
                        } as CSSProperties
                      }
                      className={cn(
                        "block h-3 w-(--part) max-w-full rounded-md bg-secondary motion-safe:animate-[table-breathe_1.8s_ease-in-out_infinite] forced-colors:border",
                        column.numeric && "ms-auto",
                      )}
                    />
                  </td>
                ))}
                {rowAction && <td className={cn("h-(--row)", line)} />}
              </tr>
            ))}
          {!showsRows && !isWaiting && (
            <tr>
              <td colSpan={span} className="p-0">
                {/* As wide as what is in view, and not as the table. */}
                <div className="sticky left-0 flex min-h-48 w-[100cqw] flex-col items-center justify-center gap-4 px-4 py-8 text-center text-base text-pretty wrap-anywhere rtl:right-0 rtl:left-auto">
                  {now === "error" ? (
                    <>
                      <div role="alert">{error ?? text.error}</div>
                      {onRetry && (
                        <button
                          type="button"
                          onClick={() => {
                            // This button goes away, so the focus goes to the table.
                            box.current?.focus({ preventScroll: true });
                            onRetry();
                          }}
                          className="h-10 cursor-pointer touch-manipulation rounded-lg bg-secondary px-4 text-sm font-semibold whitespace-nowrap text-secondary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.98] motion-reduce:transition-colors motion-reduce:duration-150 pointer-coarse:h-11"
                        >
                          {text.retry}
                        </button>
                      )}
                    </>
                  ) : (
                    (empty ?? text.empty)
                  )}
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Fills its cell, so there is no need to aim. */
function Check({
  label,
  checked,
  mixed = false,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onChange: (on: boolean, run: boolean) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  // The browser clears the mixed state on every click.
  useEffect(() => {
    if (input.current) input.current.indeterminate = mixed;
  }, [mixed, checked]);

  return (
    <label className="absolute inset-0 grid cursor-pointer place-items-center select-none has-disabled:cursor-not-allowed has-disabled:opacity-50">
      <span className="relative grid size-5 place-items-center">
        <input
          ref={input}
          id={id}
          type="checkbox"
          aria-label={label}
          checked={checked}
          disabled={disabled}
          onChange={(event) =>
            onChange(
              event.currentTarget.checked,
              (event.nativeEvent as MouseEvent).shiftKey === true,
            )
          }
          className="peer absolute inset-0 m-0 cursor-[inherit] appearance-none rounded-[min(calc(var(--radius)*0.6),30%)] border border-muted-foreground bg-card transition-colors duration-100 checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:appearance-auto"
        />
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "pointer-events-none relative size-5 text-primary-foreground transition-opacity duration-100 forced-colors:hidden",
            !checked && !mixed && "opacity-0",
          )}
        >
          <path d={mixed ? "M5.5 10h9" : "m4.5 10.5 3.5 3.5 7.5-8"} />
        </svg>
      </span>
    </label>
  );
}

/** Both ways while it could be sorted, and one way once it is. */
function SortMark({ direction }: { direction?: TableSort["direction"] }) {
  const arrow = "transition-opacity duration-150";
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", !direction && "text-muted-foreground")}
    >
      <path
        d="m5 6 3-3 3 3"
        className={cn(arrow, direction === "descending" && "opacity-0")}
      />
      <path
        d="m5 10 3 3 3-3"
        className={cn(arrow, direction === "ascending" && "opacity-0")}
      />
    </svg>
  );
}

/** In order, with whatever has no value at the end both ways. */
function sortBy<Row>(
  rows: readonly Row[],
  columns: readonly TableColumn<Row>[],
  { key, direction }: TableSort,
  locale: string,
) {
  const by = columns.find((column) => column.key === key)?.sortBy;
  if (!by) return rows;
  const words = new Intl.Collator(locale, { numeric: true });
  const sign = direction === "ascending" ? 1 : -1;
  const getValue = (row: Row) => {
    const value = by === true ? (row as Record<string, unknown>)[key] : by(row);
    const plain = value instanceof Date ? value.getTime() : value;
    const isNothing =
      plain === null ||
      plain === undefined ||
      plain === "" ||
      Number.isNaN(plain);
    return isNothing ? undefined : (plain as string | number);
  };
  return rows
    .map((row) => ({ row, value: getValue(row) }))
    .sort(({ value: a }, { value: b }) => {
      if (a === undefined || b === undefined) {
        return Number(a === undefined) - Number(b === undefined);
      }
      return typeof a === "number" && typeof b === "number"
        ? sign * (a - b)
        : sign * words.compare(String(a), String(b));
    })
    .map(({ row }) => row);
}
