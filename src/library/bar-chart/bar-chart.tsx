"use client";

import {
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes bar-chart-breathe { 50% { opacity: 0.5 } }
`;

/** Holds a place while the figures load. */
const waiting =
  "rounded-md bg-secondary text-transparent motion-safe:animate-[bar-chart-breathe_1.8s_ease-in-out_infinite] forced-colors:border";

export type BarChartItem = {
  /** Under the bar, short, such as "Mon 7". */
  label: string;
  /** In a sentence, such as "Monday 7 June". */
  longLabel?: string;
  /** From zero up. Null is a figure that couldn't be had, which isn't a zero. */
  value: number | null;
};

const words = {
  /** The heads of the two columns in the table. */
  item: "Day",
  value: "How many",
  missing: "no figure",
  showTable: "Show as a table",
  hideTable: "Hide the table",
  loading: "Getting the figures",
};

export interface BarChartProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4;
  /** What the chart says, in a sentence. If there is none, a table does. */
  summary: ReactNode;
  /** In order, from left to right. */
  items: readonly BarChartItem[];
  /** The bars before this one are what the others are compared with, in a quieter colour. */
  compareFrom?: number;
  /** What those two are called, such as "Week before" and "This week". */
  names?: readonly [before: string, now: string];
  /** A value in a sentence, such as "8 notes". */
  format?: (value: number) => string;
  /** The language numbers are written for. */
  locale?: string;
  /** Dims the bars that are there. Without any, a grey block stands in. */
  loading?: boolean;
  /** Said when every value is zero, or there are none. */
  emptyText?: ReactNode;
  /** The words of the chart itself, for another language. */
  labels?: Partial<typeof words>;
}

const getValue = ({ value }: BarChartItem) =>
  value !== null && Number.isFinite(value) ? Math.max(value, 0) : null;

/** Half of what the highest line stands for: a round number. */
function getStep(highest: number, isWhole: boolean) {
  const size = 10 ** Math.floor(Math.log10(highest / 2));
  const step =
    [1, 2, 2.5, 4, 5, 10].find((each) => each * size * 2 >= highest) ?? 10;
  return isWhole ? Math.max(1, Math.ceil(step * size)) : step * size;
}

/** Every how many bars there is room for a name, on a phone and on wider ones. */
const getEvery = (count: number, room: number) =>
  Math.max(1, Math.ceil((count * 46) / room));

export function BarChart({
  title,
  headingLevel = 2,
  summary,
  items,
  compareFrom = 0,
  names,
  format,
  locale = "en",
  loading = false,
  emptyText = "Nothing to show yet.",
  labels,
  className,
  ...props
}: BarChartProps) {
  const Heading = `h${headingLevel}` as const;
  const text = { ...words, ...labels };
  const [pointed, setPointed] = useState<number>();
  /** Where the arrow keys are. */
  const [reached, setReached] = useState<number>();

  const values = items.map(getValue);
  const highest = Math.max(0, ...values.map((value) => value ?? 0));
  const top =
    highest > 0
      ? 2 *
        getStep(
          highest,
          values.every((value) => Number.isInteger(value ?? 0)),
        )
      : 0;
  const last = items.length - 1;
  const active = [pointed, reached].find(
    (index) => index !== undefined && index <= last,
  );
  const write = (value: number) => value.toLocaleString(locale);
  const writeShort = (value: number) =>
    top >= 10_000
      ? value.toLocaleString(locale, {
          notation: "compact",
          maximumFractionDigits: 1,
        })
      : write(value);
  const say = (index: number) => {
    const value = values[index];
    const { label, longLabel = label } = items[index];
    return `${longLabel}, ${value === null ? text.missing : (format ?? write)(value)}`;
  };
  const isCompared = compareFrom > 0 && compareFrom < items.length;
  const isWaiting = loading && items.length === 0;
  const highestAt = values.indexOf(highest);
  const [small, medium, large] = [240, 520, 840].map((room) =>
    getEvery(items.length, room),
  );

  function point(event: PointerEvent<HTMLDivElement>) {
    const { left, right, width } = event.currentTarget.getBoundingClientRect();
    const from = isRtl(event.currentTarget)
      ? right - event.clientX
      : event.clientX - left;
    const index = Math.floor((from / width) * items.length);
    setPointed(Math.min(Math.max(index, 0), last));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const from = active ?? last;
    const onward = isRtl(event.currentTarget) ? -1 : 1;
    const to = {
      ArrowLeft: from - onward,
      ArrowDown: from - 1,
      ArrowRight: from + onward,
      ArrowUp: from + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setPointed(undefined);
    setReached(Math.min(Math.max(to, 0), last));
  }

  return (
    <section
      {...props}
      aria-busy={loading || undefined}
      className={cn(
        "@container bg-background px-4 py-6 text-foreground md:px-8",
        className,
      )}
    >
      <style href="bar-chart" precedence="component">
        {styles}
      </style>
      <Heading className="text-xl leading-7 font-semibold text-balance wrap-anywhere">
        {title}
      </Heading>
      <span role="status" className="sr-only">
        {isWaiting && text.loading}
      </span>
      <p className="mt-1 max-w-[42.5rem] text-pretty wrap-anywhere text-muted-foreground">
        {isWaiting ? (
          <span
            aria-hidden
            className={cn("box-decoration-clone select-none", waiting)}
          >
            {summary}
          </span>
        ) : (
          summary
        )}
      </p>
      {isWaiting ? (
        // As high as the chart with its lines above and below.
        <div
          aria-hidden
          className={cn(
            "mt-4 w-full @xl:h-[21.5rem]",
            // The names have a line of their own on a phone.
            names ? "h-[19.5rem]" : "h-[17.75rem]",
            waiting,
          )}
        />
      ) : top === 0 ? (
        <p className="mt-4 text-pretty">{emptyText}</p>
      ) : (
        <div
          className={cn(
            "transition-opacity duration-150",
            loading && "opacity-60 delay-150",
          )}
        >
          <div className="mt-4 flex min-h-6 flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm/6">
            <p aria-hidden className="font-medium wrap-anywhere tabular-nums">
              {say(active ?? last)}
            </p>
            {isCompared && names && (
              <ul className="flex flex-wrap gap-x-4 text-muted-foreground @max-xl:basis-full">
                {names.map((name, index) => (
                  <li key={name} className="flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className={cn("size-2.5 rounded-[2px]", fills[index])}
                    />
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-xs text-muted-foreground tabular-nums">
            <div
              aria-hidden
              className="flex flex-col justify-between text-right"
            >
              {[top, top / 2, 0].map((line) => (
                <span key={line} className="flex h-0 items-center justify-end">
                  {writeShort(line)}
                </span>
              ))}
            </div>
            {/* One stop for the keyboard. The arrow keys go from bar to bar. */}
            <div
              role="slider"
              tabIndex={0}
              aria-readonly
              aria-label={typeof title === "string" ? title : undefined}
              aria-valuemin={1}
              aria-valuemax={items.length}
              aria-valuenow={(active ?? last) + 1}
              aria-valuetext={say(active ?? last)}
              onKeyDown={onKeyDown}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible"))
                  setReached((index) => index ?? last);
              }}
              onBlur={() => setReached(undefined)}
              onPointerDown={point}
              onPointerMove={point}
              onPointerLeave={(event) => {
                // A finger that is lifted leaves what it tapped in sight.
                if (event.pointerType === "mouse") setPointed(undefined);
              }}
              className="relative h-45 touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring @xl:h-60"
            >
              {["top-0", "top-1/2", "top-full"].map((place) => (
                <span
                  key={place}
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 border-t border-border",
                    place,
                  )}
                />
              ))}
              <div
                aria-hidden
                style={{
                  gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
                }}
                className="absolute inset-0 grid"
              >
                {values.map((value, index) => (
                  <div
                    key={index}
                    className={cn(
                      "relative flex items-end justify-center rounded-t-sm transition-colors duration-150",
                      index === active && "bg-foreground/8",
                    )}
                  >
                    {value === null ? (
                      <span className="mb-1">–</span>
                    ) : (
                      <span
                        style={{ height: `${(value / top) * 100}%` }}
                        className={cn(
                          "relative w-[min(1.5rem,calc(100%-2px))] rounded-t-sm [print-color-adjust:exact]",
                          fills[!isCompared || index >= compareFrom ? 1 : 0],
                        )}
                      >
                        {(index === active ||
                          (active === undefined && index === highestAt)) && (
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-sm font-semibold whitespace-nowrap text-foreground">
                            {writeShort(value)}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div
              aria-hidden
              style={{
                gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
              }}
              className="col-start-2 mt-2 grid h-4"
            >
              {items.map(({ label }, index) => (
                <span key={index} className="flex min-w-0 justify-center">
                  <span
                    className={cn(
                      "whitespace-nowrap",
                      index % small !== 0 && "@max-xl:hidden",
                      index % medium !== 0 && "@xl:@max-4xl:hidden",
                      index % large !== 0 && "@4xl:hidden",
                    )}
                  >
                    {label}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <details className="group mt-3 text-sm">
            <summary className="relative w-fit cursor-pointer list-none rounded-sm font-medium underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) select-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">{text.showTable}</span>
              <span className="hidden group-open:inline">{text.hideTable}</span>
            </summary>
            <table className="mt-3 w-full max-w-md text-left tabular-nums">
              <caption className="sr-only">{title}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {text.item}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    {text.value}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ label, longLabel = label }, index) => (
                  <tr key={index} className="border-b border-border">
                    <th scope="row" className="py-2 pr-4 font-normal">
                      {longLabel}
                    </th>
                    <td className="py-2 text-right">
                      {values[index] === null
                        ? text.missing
                        : write(values[index])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      )}
    </section>
  );
}

/** What it is compared with, and what it is about. */
const fills = [
  "bg-input forced-colors:bg-[GrayText]",
  "bg-primary forced-colors:bg-[CanvasText]",
];

const isRtl = (element: Element) =>
  getComputedStyle(element).direction === "rtl";
