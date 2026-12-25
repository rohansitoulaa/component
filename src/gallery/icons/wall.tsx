"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import type { IconConcept } from "@/icons/wall";
import { cn } from "@/lib/utils";
import { cutNames, narrowest } from "./names";
import {
  countRows,
  gap,
  getHeight,
  getPageRows,
  getRange,
  move,
  type Range,
} from "./rows";
import { Tile, type Flash, type TileActions } from "./tile";
import { getLabels, getTileName, type Section } from "./view";

/* As many columns as fit: 76px each on a phone and 96px from 768, with 8px
   between two. Written out, because a height can't be worked out from the
   columns that auto-fill makes. */
const columnClass =
  "[--columns:3] max-md:@min-[328px]:[--columns:4] max-md:@min-[412px]:[--columns:5] max-md:@min-[496px]:[--columns:6] max-md:@min-[580px]:[--columns:7] max-md:@min-[664px]:[--columns:8] md:@min-[408px]:[--columns:4] md:@min-[512px]:[--columns:5] md:@min-[616px]:[--columns:6] md:@min-[720px]:[--columns:7] md:@min-[824px]:[--columns:8] md:@min-[928px]:[--columns:9]";

/** The last lists of names that were cut, by their icons and the room. */
const cuts = new WeakMap<
  readonly IconConcept[],
  { room: number; labels: string[]; names: string[] }
>();

function getNames(icons: readonly IconConcept[], room: number) {
  let cut = cuts.get(icons);
  if (cut?.room !== room) {
    const labels = getLabels(icons);
    cut = { room, labels, names: cutNames(labels, room) };
    cuts.set(icons, cut);
  }
  return cut;
}

/** The room for a name in a tile, as it would be with letters of 12px. */
function getRoom(width: number, columns: number) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const tile = (width - (columns - 1) * gap) / columns;
  return Math.max(narrowest, Math.floor((tile * 16) / rem - 8));
}

export type WallHandle = {
  /** Moves the focus to an icon, or to the one that had it last. */
  focus: (icon?: IconConcept, options?: { scroll?: boolean }) => void;
};

export function Wall({
  dataUrl,
  sections,
  listKey,
  title,
  picked,
  flashes,
  actions: { prepare, pick },
  refocusRef,
  ref,
}: {
  dataUrl: string;
  sections: readonly Section[];
  /** Changes with the search and the filters. */
  listKey: string;
  /** The heading of a search. */
  title: string;
  picked?: IconConcept;
  /** What the names of just copied icons say, by the name of the icon. */
  flashes: Readonly<Record<string, Flash>>;
  actions: Pick<TileActions, "prepare" | "pick">;
  /** Set when the focused control goes away with the next list. */
  refocusRef: RefObject<boolean>;
  ref: Ref<WallHandle>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState<number>();
  const [room, setRoom] = useState(narrowest);
  const [ranges, setRanges] = useState<{ key: string; list: Range[] }>();
  const [last, setLast] = useState({ key: listKey, index: 0 });
  // Another list starts at its first icon.
  const stop = last.key === listKey ? last.index : 0;
  const drawnFor = `${listKey} ${columns}`;

  const counts = useMemo(() => sections.map(({ count }) => count), [sections]);
  const starts = useMemo(
    () =>
      counts.map((_, at) =>
        counts.slice(0, at).reduce((sum, count) => sum + count, 0),
      ),
    [counts],
  );

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    function measure() {
      const { offsetWidth } = element as HTMLElement;
      const value = getComputedStyle(element as HTMLElement);
      const columns = Number(value.getPropertyValue("--columns"));
      setColumns(columns);
      setRoom(getRoom(offsetWidth, columns));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Finds the rows near the screen, now and on every scroll.
  useLayoutEffect(() => {
    if (!columns) return;
    let frame = 0;
    function look() {
      frame = 0;
      const grids = box.current?.querySelectorAll("[role=grid]") ?? [];
      const list = [...grids].map((grid, at) =>
        getRange(
          grid.getBoundingClientRect().top,
          counts[at],
          columns as number,
          window.innerHeight,
        ),
      );
      setRanges((current) =>
        current?.key === drawnFor && String(current.list) === String(list)
          ? current
          : { key: drawnFor, list },
      );
    }
    function onChange() {
      frame ||= requestAnimationFrame(look);
    }
    look();
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, [columns, counts, drawnFor]);

  const focusTile = useCallback((index: number, scroll: boolean) => {
    const tile = box.current?.querySelector<HTMLElement>(
      `[data-index="${index}"]`,
    );
    tile?.focus({ preventScroll: true });
    if (scroll) tile?.scrollIntoView({ block: "nearest" });
  }, []);

  function goTo(index: number, scroll = true) {
    // Its row may not be in the page yet.
    flushSync(() => setLast({ key: listKey, index }));
    focusTile(index, scroll);
  }

  useImperativeHandle(ref, () => ({
    focus(icon, { scroll = true } = {}) {
      const all = sections.flatMap(({ icons, count }) =>
        Array.from({ length: count }, (_, at) => icons[at]?.name),
      );
      const index = icon ? all.indexOf(icon.name) : -1;
      goTo(index === -1 ? stop : index, scroll);
    },
  }));

  // The focus was on something that went away with the last list.
  const hadFocus = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    const isLost = focused === document.body || !!focused?.closest("[inert]");
    if (isLost && (hadFocus.current || refocusRef.current))
      focusTile(stop, false);
    refocusRef.current = false;
    // Only when the tiles were made anew.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawnFor]);

  const actions = useMemo(
    (): TileActions => ({
      prepare,
      pick,
      focus: (index) => setLast({ key: listKey, index }),
    }),
    [prepare, pick, listKey],
  );

  function onKeyDown(event: KeyboardEvent) {
    if (!columns || event.altKey || event.metaKey || event.shiftKey) return;
    const index = Number((event.target as HTMLElement).dataset.index);
    if (Number.isNaN(index)) return;
    // What the sticky parts and the tray leave free.
    const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(
      event.target as HTMLElement,
    );
    const covered =
      parseFloat(scrollMarginTop) + parseFloat(scrollMarginBottom);
    const next = move(counts, columns, index, event.key, {
      ctrl: event.ctrlKey,
      pageRows: getPageRows(window.innerHeight - covered),
    });
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  }

  return (
    <div
      ref={box}
      onKeyDown={onKeyDown}
      onFocus={() => (hadFocus.current = true)}
      onBlur={(event) => {
        // Nothing follows when the tile is taken out of the page.
        if (event.relatedTarget) hadFocus.current = false;
      }}
      className={cn("flex flex-col gap-8", columnClass)}
    >
      {sections.map(({ category, count, icons }, at) => {
        const id = `icons-${category?.id ?? "found"}`;
        // Before the width is known, one row holds all and wraps by itself.
        const perRow = columns ?? Math.max(1, icons.length);
        // A section that has just come has no range yet.
        const known = ranges?.key === drawnFor ? ranges.list[at] : undefined;
        const near = columns
          ? (known ?? getRange(at === 0 ? 0 : Infinity, count, columns, 900))
          : ([0, 1] as const);
        const rows = Array.from(
          { length: near[1] - near[0] },
          (_, row) => near[0] + row,
        );
        const own = stop - starts[at];
        if (columns && own >= 0 && own < count) {
          const row = Math.floor(own / columns);
          if (row < near[0]) rows.unshift(row);
          if (row >= near[1]) rows.push(row);
        }
        // A grid needs a row. Far from the screen, one with one icon will do.
        const isFar = rows.length === 0;
        if (isFar) rows.push(0);
        const cut = isFar ? undefined : getNames(icons, room);

        return (
          <section key={id} aria-labelledby={id}>
            <h2
              id={id}
              className="z-5 flex items-baseline gap-2 bg-background py-2 text-2xl font-semibold xl:sticky xl:top-16"
            >
              <span className="min-w-0 wrap-anywhere">
                {category?.name ?? title}
              </span>
              {category && (
                <span className="text-sm font-normal text-muted-foreground tabular-nums">
                  {count.toLocaleString("en-GB")}
                </span>
              )}
            </h2>
            {category?.name === "Brands" && (
              <p className="pb-2 text-sm text-pretty text-muted-foreground">
                Logos belong to their owners. Check their brand rules before you
                use one.
              </p>
            )}
            <div
              role="grid"
              aria-labelledby={id}
              aria-rowcount={columns && countRows(count, columns)}
              aria-colcount={columns}
              aria-busy={icons.length === 0}
              style={{
                height: columns
                  ? getHeight(count, columns)
                  : `calc(round(up, ${count} / var(--columns), 1) * 112px - 8px)`,
              }}
              className="relative"
            >
              {rows.map((row) => (
                <div
                  key={`${perRow} ${row}`}
                  role="row"
                  aria-rowindex={row + 1}
                  style={{ top: row * 112 }}
                  className="absolute inset-x-0 grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-2"
                >
                  {icons
                    .slice(row * perRow, isFar ? 1 : (row + 1) * perRow)
                    .map((icon, column) => {
                      const place = row * perRow + column;
                      const index = starts[at] + place;
                      const label = cut?.labels[place] ?? getTileName(icon);
                      return (
                        <div
                          key={icon.name}
                          role="gridcell"
                          aria-colindex={column + 1}
                          className="min-w-0"
                        >
                          <Tile
                            // A filter may leave another version to show.
                            key={icon.versions[0].id}
                            dataUrl={dataUrl}
                            icon={icon}
                            label={label}
                            name={cut?.names[place] ?? label}
                            index={index}
                            isStop={index === stop}
                            isPicked={icon.name === picked?.name}
                            flash={flashes[icon.name]}
                            actions={actions}
                          />
                        </div>
                      );
                    })}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
