import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LineDraw } from "@/library/line-draw/line-draw";

export type BentoItem = {
  id: string;
  /** Wide is two thirds by two rows, tall one third by two rows, small one third by one. */
  size?: "wide" | "tall" | "small";
  /** Plain stands on the page. Muted and dark have a ground of their own. */
  tone?: "plain" | "muted" | "dark";
  /** An `<img>`. It fills the tile, down to the content if there is any. */
  image?: ReactNode;
  content?: ReactNode;
};

export interface BentoGridProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** Four to seven tiles. One that is false is left out, and the others close the gap. */
  items: readonly (BentoItem | false | null | undefined)[];
  /** The space between tiles, in pixels. */
  gap?: 16 | 24 | 32;
  /** How high a row is on a wide screen, in pixels. Longer text makes it higher. */
  rowHeight?: number;
}

type Place = { column: number; row: number; width: number; height: number };

/** Puts each tile in the first gap it fits, in thirds of the width, and
    stretches tiles over the gaps that are left. */
function place(items: readonly BentoItem[]): Place[] {
  const taken: (number | undefined)[][] = [];
  const isFree = (row: number, column: number) =>
    column < 3 && taken[row]?.[column] === undefined;

  const places = items.map(({ size = "small" }, index) => {
    const width = size === "wide" ? 2 : 1;
    const height = size === "small" ? 1 : 2;
    for (let row = 0; ; row++) {
      for (let column = 0; column + width <= 3; column++) {
        const cells = Array.from({ length: width * height }, (_, cell) => [
          row + Math.floor(cell / width),
          column + (cell % width),
        ]);
        if (!cells.every(([y, x]) => isFree(y, x))) continue;
        for (const [y, x] of cells) (taken[y] ??= [])[x] = index;
        return { column, row, width, height };
      }
    }
  });

  taken.forEach((cells, row) => {
    for (let column = 0; column < 3; column++) {
      if (cells[column] !== undefined) continue;
      const above = taken[row - 1]?.[column];
      const left = cells[column - 1];
      const right = cells[column + 1];
      /** Whether a tile next to the gap can widen over it at its full height. */
      const canWiden = (index?: number) =>
        index !== undefined &&
        places[index].row === row &&
        Array.from({ length: places[index].height }).every((_, y) =>
          isFree(row + y, column),
        );
      const widen = (index: number) => {
        places[index].width++;
        for (let y = 0; y < places[index].height; y++) {
          (taken[row + y] ??= [])[column] = index;
        }
      };
      if (above !== undefined && places[above].width === 1) {
        places[above].height++;
        cells[column] = above;
      } else if (left !== undefined && canWiden(left)) {
        widen(left);
      } else if (right !== undefined && canWiden(right)) {
        places[right].column--;
        widen(right);
      }
    }
  });

  // Twelve columns. One photo between two texts gets the most of its row.
  return places.map(({ column, row, width, height }) => {
    const wide = {
      column: column * 4 + 1,
      row: row + 1,
      width: width * 4,
      height,
    };
    const mates = places.filter((mate) => mate.row === row);
    if (mates.length !== 3 || mates.some((mate) => mate.height > 1))
      return wide;
    const middle =
      items[places.indexOf(mates.find((mate) => mate.column === 1)!)];
    const others = mates
      .filter((mate) => mate.column !== 1)
      .map((mate) => items[places.indexOf(mate)]);
    if (!middle.image || others.some((item) => item.image)) return wide;
    return { ...wide, column: [1, 4, 9][column], width: [3, 5, 4][column] };
  });
}

const tones = {
  plain: "",
  muted: "rounded-xl bg-muted",
  // The class is for projects that set the mode with one. A card's ground, so
  // that the tile still shows on a dark page.
  dark: "dark rounded-xl bg-card text-foreground [color-scheme:dark]",
};

export function BentoGrid({
  items,
  gap = 24,
  rowHeight = 280,
  className,
  style,
  ...props
}: BentoGridProps) {
  const tiles = items.filter((item) => !!item);
  const places = place(tiles);
  const halves = tiles.filter(({ size }) => size !== "wide");

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
      style={style}
    >
      <ul
        className="mx-auto grid w-full max-w-7xl gap-(--gap) md:grid-cols-2 lg:auto-rows-[minmax(var(--row),auto)] lg:grid-cols-12"
        style={
          {
            "--gap": `${gap}px`,
            "--row": `${rowHeight}px`,
          } as CSSProperties
        }
      >
        {tiles.map(({ id, size, tone = "plain", image, content }, index) => {
          const { column, row, width, height } = places[index];
          const alone =
            size === "wide" ||
            (halves.length % 2 === 1 && tiles[index] === halves.at(-1));
          return (
            <li
              key={id}
              className={cn(
                "flex min-w-0 flex-col lg:col-(--column) lg:row-(--at)",
                alone && "md:max-lg:col-span-2",
                tones[tone],
                tone !== "plain" && image && "overflow-hidden",
              )}
              style={
                {
                  "--column": `${column} / span ${width}`,
                  "--at": `${row} / span ${height}`,
                } as CSSProperties
              }
            >
              {image && (
                <div
                  className={cn(
                    "relative min-h-0 grow overflow-hidden bg-muted max-lg:aspect-4/3 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                    alone && "md:max-lg:aspect-video",
                    tone === "plain" && "rounded-xl",
                  )}
                >
                  {image}
                </div>
              )}
              {content && (
                <div
                  className={cn(
                    "min-w-0 text-lg text-pretty wrap-anywhere",
                    !image && "flex grow flex-col",
                    tone === "plain" ? image && "pt-3" : "p-5 xl:p-6",
                  )}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export type Tide = {
  /** Local time where the water is, as YYYY-MM-DDTHH:MM. */
  time: string;
  type: "low" | "high";
};

export interface TideTileProps extends ComponentProps<"div"> {
  /** Every tide of today and the first ones of tomorrow, earliest first. */
  tides: readonly Tide[];
  /** The time it is there, written like the tides. Pass a new one to move the mark. */
  now: string;
  /** What the low water means for a visitor, such as when a walk is open. */
  children?: ReactNode;
  /** Draws the curve once when it is first seen. */
  drawCurve?: boolean;
  lowLabel?: string;
  highLabel?: string;
  /** Stands before the time at the mark. */
  nowLabel?: string;
  /** The language "tomorrow" is written in. */
  locale?: string;
}

const day = 24 * 60;
/** From one high water to the next low, on average, in minutes. */
const halfTide = 373;
const curve = { width: 360, high: 10, low: 62, height: 72 };

/** Minutes, counted the same on a server and in a browser anywhere. */
const toMinutes = (time: string) => Date.parse(`${time}Z`) / 60_000;

export function TideTile({
  tides,
  now,
  children,
  drawCurve = true,
  lowLabel = "Low water",
  highLabel = "High water",
  nowLabel = "Now",
  locale = "en-GB",
  className,
  ...props
}: TideTileProps) {
  const midnight = toMinutes(`${now.slice(0, 10)}T00:00`);
  const minute = toMinutes(now) - midnight;
  const points = tides.map(({ time, type }) => ({
    time,
    type,
    minute: toMinutes(time) - midnight,
  }));
  const next = points.find((point) => point.minute >= minute);
  if (!next) return null;

  const daysAway = Math.floor(next.minute / day);
  const label = next.type === "low" ? lowLabel : highLabel;
  const when =
    daysAway > 0
      ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
          daysAway,
          "day",
        )
      : undefined;

  // One more at each end, so the line runs from edge to edge.
  const turn = (type: Tide["type"]) => (type === "low" ? "high" : "low");
  const [first, last] = [points[0], points.at(-1)!];
  const line = [
    { minute: first.minute - halfTide, type: turn(first.type) },
    ...points,
    { minute: last.minute + halfTide, type: turn(last.type) },
  ].map((point) => ({
    x: (point.minute / day) * curve.width,
    y: point.type === "low" ? curve.low : curve.high,
  }));
  const path = line
    .map(({ x, y }, index) => {
      if (index === 0) return `M${round(x)} ${y}`;
      const from = line[index - 1];
      // As close to a wave as one curve gets.
      const reach = (x - from.x) * 0.3642;
      return `C${round(from.x + reach)} ${from.y} ${round(x - reach)} ${y} ${round(x)} ${y}`;
    })
    .join("");
  const start = line[0];

  const at = (minute / day) * curve.width;
  const after = line.findIndex(({ x }) => x > at);
  const [a, b] = [line[after - 1], line[after]];
  const height =
    a && b
      ? a.y +
        ((b.y - a.y) * (1 - Math.cos((Math.PI * (at - a.x)) / (b.x - a.x)))) / 2
      : curve.low;

  const picture = (
    <svg
      aria-hidden
      viewBox={`0 0 ${curve.width} ${curve.height}`}
      preserveAspectRatio="none"
      className="block h-18 w-full lg:h-24"
    >
      <path
        d={`${path}V${curve.height}H${round(start.x)}Z`}
        className="fill-primary/15"
      />
      <path
        d={path}
        fill="none"
        className="stroke-primary"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );

  return (
    <div {...props} className={cn("flex grow flex-col", className)}>
      <p className="flex flex-wrap items-baseline gap-x-3 text-lg">
        <span>
          {label}
          {when && ` ${when}`}
        </span>
        <time
          dateTime={next.time}
          className="text-4xl leading-none font-semibold tracking-[-0.02em] tabular-nums xl:text-5xl xl:leading-none"
        >
          {next.time.slice(11)}
        </time>
      </p>
      {children && (
        <div className="mt-2 text-base text-pretty text-muted-foreground">
          {children}
        </div>
      )}
      <div className="relative mt-auto pt-5">
        <div className="relative">
          {drawCurve ? <LineDraw duration={900}>{picture}</LineDraw> : picture}
          <span
            aria-hidden
            className="absolute size-3 -translate-1/2 rounded-full bg-foreground"
            style={{
              left: `${(at / curve.width) * 100}%`,
              top: `${(height / curve.height) * 100}%`,
            }}
          />
        </div>
        <p
          className="mt-1 w-24 text-center text-sm whitespace-nowrap tabular-nums"
          style={{
            marginInlineStart: `clamp(0px, calc(${((at / curve.width) * 100).toFixed(2)}% - 3rem), calc(100% - 6rem))`,
          }}
        >
          {nowLabel} <time dateTime={now}>{now.slice(11)}</time>
        </p>
      </div>
    </div>
  );
}

const round = (number: number) => Math.round(number * 10) / 10;
