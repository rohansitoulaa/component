/* The wall as numbers. A tile always has the same height, so the place of
   every row is known without drawing it. */

export const tileHeight = 104;
export const gap = 8;
const rowHeight = tileHeight + gap;

/** How far from the screen rows are already drawn. */
const margin = 600;

export type Range = readonly [from: number, to: number];

export function countRows(count: number, columns: number) {
  return Math.ceil(count / columns);
}

export function getHeight(count: number, columns: number) {
  return Math.max(0, countRows(count, columns) * rowHeight - gap);
}

/** The rows to draw of a section whose first row is at `top` on the screen. */
export function getRange(
  top: number,
  count: number,
  columns: number,
  screen: number,
): Range {
  const rows = countRows(count, columns);
  const clamp = (row: number) => Math.min(rows, Math.max(0, row));
  const from = clamp(Math.floor((-margin - top) / rowHeight));
  const to = clamp(Math.ceil((screen + margin - top) / rowHeight));
  return [from, Math.max(from, to)];
}

/** How many rows Page Up and Page Down go past. */
export function getPageRows(free: number) {
  return Math.max(1, Math.floor(free / rowHeight));
}

type Place = { section: number; row: number; column: number };

/**
 * Where a key leads from the icon at `index`, counted through all sections.
 * Nothing for a key that doesn't move.
 */
export function move(
  counts: readonly number[],
  columns: number,
  index: number,
  key: string,
  { ctrl = false, pageRows = 1 } = {},
): number | undefined {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return undefined;
  const starts = counts.map((_, section) =>
    counts.slice(0, section).reduce((sum, count) => sum + count, 0),
  );

  function toPlace(target: number): Place {
    const section = starts.findLastIndex(
      (start, at) => start <= target && counts[at] > 0,
    );
    const within = target - starts[section];
    return {
      section,
      row: Math.floor(within / columns),
      column: within % columns,
    };
  }
  /** The last row may be shorter, so the nearest icon is its last one. */
  function toIndex({ section, row, column }: Place) {
    const within = Math.min(row * columns + column, counts[section] - 1);
    return starts[section] + within;
  }
  function goRows(steps: number) {
    const place = toPlace(index);
    const direction = Math.sign(steps);
    for (let left = Math.abs(steps); left > 0; left--) {
      let { section, row } = place;
      row += direction;
      while (row < 0 || row >= countRows(counts[section], columns)) {
        section += direction;
        if (section < 0 || section >= counts.length) return toIndex(place);
        row = direction > 0 ? 0 : countRows(counts[section], columns) - 1;
        if (counts[section] > 0) break;
      }
      place.section = section;
      place.row = row;
    }
    return toIndex(place);
  }

  const place = toPlace(index);
  switch (key) {
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowRight":
      return Math.min(total - 1, index + 1);
    case "ArrowUp":
      return goRows(-1);
    case "ArrowDown":
      return goRows(1);
    case "PageUp":
      return goRows(-pageRows);
    case "PageDown":
      return goRows(pageRows);
    case "Home":
      return ctrl ? 0 : toIndex({ ...place, column: 0 });
    case "End":
      return ctrl ? total - 1 : toIndex({ ...place, column: columns - 1 });
    default:
      return undefined;
  }
}

const mostCode = 320;
const enoughCode = 128;

/**
 * How high the box with the code is, so that the picked tile still fits
 * between the sticky parts and the tray. On a screen too short for both, the
 * tray only stays clear of the header.
 */
export function fitCode({
  screen,
  header,
  covered,
  bottom,
  rest,
}: {
  screen: number;
  header: number;
  /** What the sticky parts take at the top, with the header. */
  covered: number;
  /** From the tray to the edge of the screen. */
  bottom: number;
  /** The height of the open tray without that box. */
  rest: number;
}) {
  const wanted = Math.max(enoughCode, Math.min(mostCode, screen * 0.4));
  const beside = screen - covered - tileHeight - gap - bottom - rest;
  if (beside >= enoughCode) {
    return { height: Math.min(wanted, beside), isCrowded: false };
  }
  const alone = screen - header - gap - bottom - rest;
  return { height: Math.max(48, Math.min(enoughCode, alone)), isCrowded: true };
}
