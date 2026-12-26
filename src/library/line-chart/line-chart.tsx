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
@keyframes line-chart-breathe { 50% { opacity: 0.5 } }
`;

/** Holds a place while the figures load. */
const waiting =
  "rounded-md bg-secondary text-transparent motion-safe:animate-[line-chart-breathe_1.8s_ease-in-out_infinite] forced-colors:border";

export type LineChartLabel = {
  /** Under the chart, short, such as "27 Sep". */
  label: string;
  /** In a sentence, such as "Week of 27 September". */
  longLabel?: string;
};

export type LineChartLine = {
  /** Such as "Last autumn". */
  name: string;
  /** The name in the middle of a sentence, such as "last autumn". */
  inSentence?: string;
  /**
   * One for each label, or fewer when the rest hasn't come yet. Null is a
   * figure that couldn't be had, which isn't a zero.
   */
  values: readonly (number | null)[];
};

const words = {
  /** The head of the first column in the table. */
  item: "When",
  missing: "no figure",
  soFar: "so far",
  /** Said when there are places for figures, and not one figure. */
  failed: "The figures couldn’t be had.",
  showTable: "Show as a table",
  hideTable: "Hide the table",
  loading: "Getting the figures",
};

export interface LineChartProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4;
  /** What the chart says, in a sentence. If there is none, a table does. */
  summary: ReactNode;
  /** The points in time, evenly spaced and in order. */
  labels: readonly LineChartLabel[];
  /** What it is about, and what that is compared with. Two at most. */
  lines: readonly LineChartLine[];
  /** From here on the first line isn't over yet. Those are rings with "so far", and no line goes to them: two days of a week aren't a fall. */
  partialFrom?: number;
  /** What happened at a point, such as "First frost". Two at most. */
  remarks?: readonly { at: number; text: string }[];
  /** From zero, or from about the lowest figure. Say so in the summary then. */
  baseline?: "zero" | "auto";
  /** A value in a sentence, such as "47 calls". */
  format?: (value: number) => string;
  /** The language numbers are written for. */
  locale?: string;
  /** Dims the lines that are there. Without any, a grey block stands in. */
  loading?: boolean;
  /** Said when there are no points at all. */
  emptyText?: ReactNode;
  /** The words of the chart itself, for another language. */
  words?: Partial<typeof words>;
}

type Value = number | null | undefined;

const isFigure = (value: Value): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** Without what is left behind by 0.1 + 0.2. */
const clean = (value: number) => Number(value.toPrecision(12));

/** The lines across, from the foot up: round numbers with all values between. */
function getScale(values: readonly number[], isAuto: boolean) {
  const low = Math.min(...values, isAuto ? Infinity : 0);
  const high = Math.max(...values, isAuto ? -Infinity : 0);
  const isWhole = values.every(Number.isInteger);
  // Below and above zero need one more, so that zero is one of them.
  const most = low < 0 && high > 0 ? 3 : 2;
  let size = 10 ** Math.floor(Math.log10((high - low || high || 1) / most));
  if (!Number.isFinite(size)) size = 1;
  if (isWhole) size = Math.max(size, 1);
  for (; ; size *= 10) {
    for (const each of [1, 2, 2.5, 3, 4, 5, 6, 8]) {
      const step = clean(each * size);
      if (isWhole && !Number.isInteger(step)) continue;
      const first = Math.floor(low / step + 1e-9);
      const count = Math.ceil(high / step - 1e-9) - first;
      if (count > most) continue;
      return Array.from({ length: Math.max(count, 2) + 1 }, (_, index) =>
        clean((first + index) * step),
      );
    }
  }
}

/** More points than pixels say nothing. The highest and the lowest stay. */
function thinOut(values: readonly Value[]) {
  const size = Math.ceil(values.length / 400);
  const all = values.map((_, index) => index);
  if (size < 3) return all;
  return all.filter((index) => {
    const start = index - (index % size);
    const some = values.slice(start, start + size);
    if (!some.every(isFigure)) return true;
    return (
      index === values.length - 1 ||
      index - start === some.indexOf(Math.max(...some)) ||
      index - start === some.indexOf(Math.min(...some))
    );
  });
}

/** Moves two names on top of each other apart. In pixels, within the height. */
function moveApart(places: number[], height: number) {
  const [a, b] = places;
  if (places.length < 2 || Math.abs(a - b) >= nameHeight) return places;
  const middle = Math.min(
    Math.max((a + b) / 2, nameHeight / 2),
    height - nameHeight / 2,
  );
  const half = (a > b ? nameHeight : -nameHeight) / 2;
  return [middle + half, middle - half];
}

const nameHeight = 20;
/** As high as it is on a wide screen, where the names stand at the lines. */
const wideHeight = 240;
/** About how wide a letter of the small text is. */
const letter = 6.5;

export function LineChart({
  title,
  headingLevel = 2,
  summary,
  labels,
  lines,
  partialFrom = Infinity,
  remarks = [],
  baseline = "zero",
  format,
  locale = "en",
  loading = false,
  emptyText = "Nothing to show yet.",
  words: ownWords,
  className,
  ...props
}: LineChartProps) {
  const Heading = `h${headingLevel}` as const;
  const text = { ...words, ...ownWords };
  const [pointed, setPointed] = useState<number>();
  /** Where the arrow keys are. */
  const [reached, setReached] = useState<number>();

  const drawn = lines.slice(0, 2).map((line, index) => ({
    ...line,
    values: line.values.slice(0, labels.length),
    look: looks[index],
  }));
  const figures = drawn.flatMap(({ values }) => values.filter(isFigure));
  const isWaiting = loading && figures.length === 0;
  const last = labels.length - 1;
  const [now] = drawn;
  const latest = now?.values.findLastIndex(isFigure) ?? -1;
  const active = [pointed, reached].find(
    (index) => index !== undefined && index <= last,
  );
  const shown = active ?? (latest === -1 ? last : latest);

  const scale = figures.length
    ? getScale(figures, baseline === "auto")
    : [0, 1];
  const foot = scale[0];
  const top = scale[scale.length - 1];
  /** Both in percent: from the start, and from the top. */
  const toX = (index: number) =>
    last === 0 ? 50 : toHundredths((index / last) * 100);
  const toY = (value: number) =>
    toHundredths(((top - value) / (top - foot)) * 100);

  const numbers = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 15,
  });
  const write = (value: number) => numbers.format(value);
  const isLong = Math.max(Math.abs(foot), Math.abs(top)) >= 10_000;
  const writeShort = (value: number) =>
    isLong
      ? value.toLocaleString(locale, {
          notation: "compact",
          maximumFractionDigits: 1,
        })
      : write(value);

  const events = remarks
    .slice(0, 2)
    .filter(({ at }) => labels[at])
    .map((remark) => ({ ...remark, x: toX(remark.at) }));
  const getName = (index: number) => {
    const { label, longLabel = label } = labels[index];
    const said = events.filter(({ at }) => at === index);
    return [longLabel, ...said.map((event) => event.text)].join(", ");
  };
  const say = (index: number) => {
    const parts: string[] = [];
    drawn.forEach(({ name, inSentence = name, values }, line) => {
      const value: Value = values[index];
      // It hasn't come yet, which isn't worth a word.
      if (value === undefined) return;
      const writeOut = parts.length === 0 && format ? format : write;
      const said = isFigure(value) ? writeOut(value) : text.missing;
      const isPartial =
        line === 0 && index >= partialFrom && isFigure(value)
          ? ` ${text.soFar}`
          : "";
      parts.push(`${line === 0 ? "" : `${inSentence} `}${said}${isPartial}`);
    });
    return [getName(index), ...parts].join(", ");
  };

  /** The pieces of a line. A gap ends one, and the next begins after it. */
  const toPath = (values: readonly Value[], from: number, to: number) => {
    let isJoined = false;
    let path = "";
    for (const index of thinOut(values)) {
      if (index < from || index > to) continue;
      const value = values[index];
      if (!isFigure(value)) {
        isJoined = false;
        continue;
      }
      path += `${isJoined ? "L" : "M"}${toX(index)} ${toY(value)}`;
      isJoined = true;
    }
    return path;
  };

  /** Whether no line runs through a place. Heights are parts of the whole. */
  const isClear = (from: number, to: number, place: number, half: number) =>
    drawn.every(({ values }, line) => {
      for (let index = from; index <= to; index++) {
        const value = values[index];
        if (!isFigure(value)) continue;
        const next = values[index + 1];
        const isJoined =
          isFigure(next) &&
          index < to &&
          (line !== 0 || index + 1 < partialFrom);
        const [a, b] = [value, isJoined ? next : value].map(
          (each) => toY(each) / 100,
        );
        // Its own end is where it belongs.
        const isEnd = !isJoined && index === from;
        if (
          !isEnd &&
          Math.min(a, b) < place + half &&
          Math.max(a, b) > place - half
        )
          return false;
      }
      return true;
    });

  /** "so far" stands beside the last ring, where no line runs through it. */
  const ringAt = now ? now.values.findLastIndex(isFigure) : -1;
  const ring =
    ringAt >= partialFrom
      ? (() => {
          const x = toX(ringAt);
          const y = toY(now.values[ringAt] as number) / 100;
          const room = Math.ceil(last * 0.25);
          const spots = [
            { by: 0, isBeside: true },
            { by: 0.1, isBeside: false },
            { by: -0.1, isBeside: false },
          ];
          const spot =
            spots.find(({ by, isBeside }) => {
              const [from, to] = isBeside
                ? [ringAt, Math.min(ringAt + room, last)]
                : [Math.max(ringAt - room, 0), ringAt];
              return (
                (!isBeside || x <= 78) &&
                y + by > 0.04 &&
                y + by < 0.96 &&
                isClear(from, to, y + by, 0.045)
              );
            }) ?? spots[y > 0.5 ? 2 : 1];
          return { x, y: (y + spot.by) * 100, isBeside: spot.isBeside };
        })()
      : undefined;

  // The names stand where the lines end, or above the chart if they're long.
  const isNamed = drawn.length > 1;
  const atEnds = isNamed && drawn.every(({ name }) => name.length <= 18);
  const ends = atEnds
    ? drawn.flatMap(({ name, values, look }, line) => {
        const full = line === 0 ? values.slice(0, partialFrom) : values;
        const lastFull = full.findLastIndex(isFigure);
        const end = lastFull === -1 ? values.findLastIndex(isFigure) : lastFull;
        if (end === -1) return [];
        const x = toX(end);
        const y = (toY(values[end] as number) / 100) * wideHeight;
        const isInside = x <= 60;
        const room = Math.ceil(last * 0.35);
        const after = [end, Math.min(end + room, last)] as const;
        const before = [Math.max(end - room, 0), end] as const;
        const isFree = (place: number, [from, to]: readonly [number, number]) =>
          place >= 10 &&
          place <= wideHeight - 10 &&
          isClear(from, to, place / wideHeight, 12 / wideHeight);
        // After its end, above its end, and only then further away.
        const spots = [
          { at: y, isBefore: false },
          { at: y + 20, isBefore: false },
          { at: y - 20, isBefore: false },
          { at: y - 18, isBefore: true },
          { at: y + 40, isBefore: false },
          { at: y - 40, isBefore: false },
        ];
        const spot = isInside
          ? spots.find(({ at, isBefore }) =>
              isFree(at, isBefore && x > 30 ? before : after),
            )
          : undefined;
        const isBefore = Boolean(spot?.isBefore) && x > 30;
        return [{ name, look, x, y: spot?.at ?? y, isInside, isBefore }];
      })
    : [];
  const places = moveApart(
    ends.map(({ y }) => y),
    wideHeight,
  );
  const outside = ends.filter(({ isInside }) => !isInside);

  /** The labels there is room for on a phone, a tablet and a wide screen. */
  const width =
    Math.max(4, ...labels.map(({ label }) => label.length)) * letter + 8;
  const rooms = [240, 360, 650].map((room) => {
    const space = last > 0 ? room / last : room;
    const every = Math.max(1, Math.ceil(width / space));
    return (index: number) =>
      index % every === 0 &&
      (index === last
        ? last === 0 || every * space >= width * 1.5
        : (last - index) * space >= width / 2 - 16);
  });

  /** Where a remark's words are, on the narrowest screen. */
  const spans = events.map(({ x, text: said }) => {
    const length = said.length * letter;
    const start = (x / 100) * 240 - length * (x < 25 ? 0 : x > 75 ? 1 : 1 / 2);
    return [start, start + length];
  });
  const rows =
    spans.length === 2 &&
    spans[0][0] < spans[1][1] + 8 &&
    spans[1][0] < spans[0][1] + 8
      ? 2
      : spans.length && 1;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget;
    const { left, width } = box.getBoundingClientRect();
    const part = (event.clientX - left) / width;
    const index = Math.round((isRtl(box) ? 1 - part : part) * last);
    setPointed(Math.min(Math.max(index, 0), last));
  }

  function onKeyDown(event: KeyboardEvent) {
    const onward = isRtl(event.currentTarget) ? -1 : 1;
    const to = {
      ArrowLeft: shown - onward,
      ArrowDown: shown - 1,
      ArrowRight: shown + onward,
      ArrowUp: shown + 1,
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
        "@container min-w-0 bg-background px-4 py-6 text-foreground md:px-8",
        className,
      )}
    >
      <style href="line-chart" precedence="component">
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
          style={{ paddingBottom: rows * remarkHeight }}
          className={cn(
            "mt-4 box-content w-full @xl:h-[21.5rem]",
            // The names have a line of their own on a phone.
            isNamed ? "h-[21rem]" : "h-[17.75rem]",
            waiting,
          )}
        />
      ) : figures.length === 0 ? (
        <p className="mt-4 text-pretty">
          {drawn.some(({ values }) => values.length > 0)
            ? text.failed
            : emptyText}
        </p>
      ) : (
        <div
          className={cn(
            "transition-opacity duration-150",
            loading && "opacity-60 delay-150",
          )}
        >
          <div className="mt-4 flex min-h-6 flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm/6">
            {/* On a phone the longest takes two lines. Room for both, so that the
                chart stays where the finger is. */}
            <p
              aria-hidden
              className={cn(
                "font-medium wrap-anywhere tabular-nums",
                isNamed && "@max-xl:min-h-12",
              )}
            >
              {say(shown)}
            </p>
            {isNamed && (
              <ul
                className={cn(
                  "flex flex-wrap gap-x-4 @max-xl:basis-full",
                  atEnds && "@xl:hidden",
                )}
              >
                {drawn.map(({ name, look }) => (
                  <li
                    key={name}
                    className="flex min-w-0 items-center gap-1.5 wrap-anywhere"
                  >
                    <Piece className={look.piece} />
                    <span className="min-w-0">{name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2 text-xs text-muted-foreground tabular-nums">
            {rows > 0 && (
              <div
                aria-hidden
                style={{ height: rows * remarkHeight }}
                className="relative col-start-2"
              >
                {events.map(({ at, text: said, x }, index) => (
                  <span
                    key={at}
                    style={{
                      insetInlineStart: `${x}%`,
                      bottom: (rows - 1 - (index % rows)) * remarkHeight + 4,
                      maxWidth: `${x < 25 ? 100 - x : x > 75 ? x : 2 * Math.min(x, 100 - x)}%`,
                    }}
                    className={cn(
                      "absolute truncate leading-4 text-foreground",
                      x > 75
                        ? "-translate-x-full rtl:translate-x-full"
                        : x >= 25 && "-translate-x-1/2 rtl:translate-x-1/2",
                    )}
                  >
                    {said}
                  </span>
                ))}
              </div>
            )}
            <div
              aria-hidden
              className="col-start-1 flex flex-col-reverse justify-between"
            >
              {scale.map((line) => (
                <span key={line} className="flex h-0 items-center justify-end">
                  <span dir="ltr">{writeShort(line)}</span>
                </span>
              ))}
            </div>
            {/* One stop for the keyboard. The arrow keys go from point to point. */}
            <div
              role="slider"
              tabIndex={0}
              aria-readonly
              aria-label={typeof title === "string" ? title : undefined}
              aria-valuemin={1}
              aria-valuemax={labels.length}
              aria-valuenow={shown + 1}
              aria-valuetext={say(shown)}
              onKeyDown={onKeyDown}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible"))
                  setReached((index) => index ?? shown);
              }}
              onBlur={() => setReached(undefined)}
              onPointerDown={point}
              onPointerMove={point}
              onPointerLeave={(event) => {
                // A finger that is lifted leaves what it tapped in sight.
                if (event.pointerType === "mouse") setPointed(undefined);
              }}
              className="relative col-start-2 h-45 touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring @xl:h-60"
            >
              {scale.map((line) => (
                <span
                  key={line}
                  aria-hidden
                  style={{ top: `${toY(line)}%` }}
                  className={cn(
                    "absolute inset-x-0 border-t border-border",
                    // Zero in the middle is where up turns into down.
                    line === 0 && foot < 0 && "border-input",
                  )}
                />
              ))}
              {events.map(({ at, x }) => {
                const heights = drawn
                  .map(({ values }) => values[at])
                  .filter(isFigure)
                  .map(toY);
                return (
                  <span
                    key={at}
                    aria-hidden
                    style={{
                      insetInlineStart: `${x}%`,
                      height: `calc(${heights.length ? Math.min(...heights) : 100}% - 4px)`,
                    }}
                    className="absolute top-0 w-px bg-input forced-colors:bg-[CanvasText]"
                  />
                );
              })}
              {active !== undefined && (
                <span
                  aria-hidden
                  style={{ insetInlineStart: `${toX(active)}%` }}
                  className="absolute inset-y-0 w-px bg-foreground/40 forced-colors:bg-[CanvasText]"
                />
              )}
              <svg
                aria-hidden
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="pointer-events-none absolute inset-0 size-full overflow-visible rtl:-scale-x-100"
              >
                {/* The one it is about lies on top. */}
                {drawn.toReversed().map(({ name, values, look }) => {
                  const isPartial = look === looks[0] && partialFrom <= last;
                  return (
                    <g key={name} className={look.line}>
                      <path
                        d={toPath(
                          values,
                          0,
                          isPartial ? partialFrom - 1 : last,
                        )}
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
              </svg>
              {drawn.toReversed().map(({ name, values, look }) => {
                const isNow = look === looks[0];
                const isOpen = (index: number) => isNow && index >= partialFrom;
                /** Whether a line goes to it. */
                const isDrawn = (index: number) =>
                  isFigure(values[index]) && !isOpen(index);
                const dots = new Set(
                  values.flatMap((value, index) =>
                    isFigure(value) &&
                    (isOpen(index) ||
                      (!isDrawn(index - 1) && !isDrawn(index + 1)))
                      ? [index]
                      : [],
                  ),
                );
                if (active !== undefined && isFigure(values[active]))
                  dots.add(active);
                return [...dots].map((index) => (
                  <span
                    key={`${name} ${index}`}
                    aria-hidden
                    style={{
                      insetInlineStart: `${toX(index)}%`,
                      top: `${toY(values[index] as number)}%`,
                    }}
                    className={cn(
                      "absolute -translate-x-1/2 -translate-y-1/2 rounded-full [print-color-adjust:exact] rtl:translate-x-1/2",
                      index === active
                        ? "size-3 border-2 border-background"
                        : "size-2",
                      isOpen(index)
                        ? cn("border-2 bg-background", look.open)
                        : look.dot,
                    )}
                  />
                ));
              })}
              {ring && (
                <span
                  aria-hidden
                  style={{ insetInlineStart: `${ring.x}%`, top: `${ring.y}%` }}
                  className={cn(
                    "pointer-events-none absolute -translate-y-1/2 leading-4 whitespace-nowrap text-foreground",
                    ring.isBeside
                      ? "ms-2.5"
                      : "-translate-x-full rtl:translate-x-full",
                  )}
                >
                  {text.soFar}
                </span>
              )}
              {ends.map(({ name, x, isInside, isBefore }, index) =>
                isInside ? (
                  <span
                    key={name}
                    aria-hidden
                    style={{ insetInlineStart: `${x}%`, top: places[index] }}
                    className={cn(
                      "pointer-events-none absolute -translate-y-1/2 text-sm/5 whitespace-nowrap text-foreground @max-xl:hidden",
                      isBefore
                        ? "-translate-x-full rtl:translate-x-full"
                        : "ms-3",
                    )}
                  >
                    {name}
                  </span>
                ) : null,
              )}
            </div>
            {outside.length > 0 && (
              <div
                aria-hidden
                className="relative col-start-3 text-sm/5 whitespace-nowrap text-foreground @max-xl:hidden"
              >
                {ends.map(({ name, look, x, isInside }, index) =>
                  isInside ? null : (
                    // One without height keeps the column as wide as the names.
                    <span key={name} className="flex h-0 items-start">
                      <span
                        style={{ top: places[index] }}
                        className="relative flex -translate-y-1/2 items-center gap-1.5"
                      >
                        {x < 100 && <Piece className={look.piece} />}
                        {name}
                      </span>
                    </span>
                  ),
                )}
              </div>
            )}
            <div aria-hidden className="relative col-start-2 mt-2 h-4">
              {labels.map(({ label }, index) => {
                const [small, medium, large] = rooms.map((hasRoom) =>
                  hasRoom(index),
                );
                if (!small && !medium && !large) return null;
                return (
                  <span
                    key={index}
                    style={{ insetInlineStart: `${toX(index)}%` }}
                    className={cn(
                      "absolute whitespace-nowrap",
                      index === last && last > 0
                        ? "-translate-x-full rtl:translate-x-full"
                        : "-translate-x-1/2 rtl:translate-x-1/2",
                      !small && "@max-xl:hidden",
                      !medium && "@xl:@max-4xl:hidden",
                      !large && "@4xl:hidden",
                    )}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
          <details className="group mt-3 text-sm">
            <summary className="relative w-fit cursor-pointer list-none rounded-sm font-medium underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) select-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">{text.showTable}</span>
              <span className="hidden group-open:inline">{text.hideTable}</span>
            </summary>
            <table className="mt-3 w-full max-w-xl text-end tabular-nums [&_td,&_th]:py-2 [&_td,&_th]:font-normal [&_td,&_th]:not-first:ps-4 [&_th]:first:text-start [&_tr]:border-b [&_tr]:border-border">
              <caption className="sr-only">{title}</caption>
              <thead className="[&_th]:font-medium">
                <tr>
                  <th scope="col">{text.item}</th>
                  {drawn.map(({ name }) => (
                    <th key={name} scope="col" className="wrap-anywhere">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {labels.map((_, index) => (
                  <tr key={index}>
                    <th scope="row">{getName(index)}</th>
                    {drawn.map(({ name, values }, line) => {
                      const value: Value = values[index];
                      return (
                        <td key={name}>
                          {value === undefined
                            ? "–"
                            : isFigure(value)
                              ? `${write(value)}${line === 0 && index >= partialFrom ? ` ${text.soFar}` : ""}`
                              : text.missing}
                        </td>
                      );
                    })}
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

/** Finer than any screen, and a year of them stays small. */
const toHundredths = (value: number) => Math.round(value * 100) / 100;

const isRtl = (element: Element) =>
  getComputedStyle(element).direction === "rtl";

/** A line of words over the chart. */
const remarkHeight = 20;

/** What it is about, and what it is compared with. */
const looks = [
  {
    line: "stroke-primary stroke-2 forced-colors:stroke-[CanvasText]",
    dot: "bg-primary forced-colors:bg-[CanvasText]",
    open: "border-primary forced-colors:border-[CanvasText]",
    piece: "border-t-2 border-primary forced-colors:border-[CanvasText]",
  },
  {
    line: "stroke-input stroke-[1.5] forced-colors:stroke-[GrayText]",
    dot: "bg-input forced-colors:bg-[GrayText]",
    open: "border-input forced-colors:border-[GrayText]",
    piece: "border-t-[1.5px] border-input forced-colors:border-[GrayText]",
  },
];

/** A piece of the line, beside its name. */
function Piece({ className }: { className: string }) {
  return <span aria-hidden className={cn("w-4 shrink-0", className)} />;
}
