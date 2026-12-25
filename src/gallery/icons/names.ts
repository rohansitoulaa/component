/* Names of tiles in two lines. A name that is too long is cut in the middle,
   because many names differ only in their last word. The browser can't do
   that, so the lines are made here, on the server too. */

/** How wide the letters of the site's font are at 12px. */
const widths: Record<string, number> = {
  a: 6.7,
  b: 7.31,
  c: 6.6,
  d: 7.3,
  e: 6.81,
  f: 4.68,
  g: 7.04,
  h: 7.18,
  i: 3,
  j: 3.27,
  k: 6.58,
  l: 3,
  m: 10.77,
  n: 7.18,
  o: 7.23,
  p: 7.31,
  q: 7.3,
  r: 4.8,
  s: 6.48,
  t: 4.7,
  u: 7.07,
  v: 6.79,
  w: 10.08,
  x: 6.52,
  y: 6.98,
  z: 6.15,
  0: 7.87,
  1: 3.7,
  2: 7.05,
  3: 7.26,
  4: 7.38,
  5: 7.14,
  6: 7.71,
  7: 6.36,
  8: 7.77,
  9: 7.66,
  "-": 4.13,
  "…": 8.54,
};
const widest = 10.77;

/** The room for a name in the narrowest tile. */
export const narrowest = 68;

function measure(text: string) {
  let sum = 0;
  for (const letter of text) sum += widths[letter] ?? widest;
  return sum;
}

/** The longest start of a text that leaves room for the rest of the line. */
function getStart(text: string, rest: string, width: number) {
  let length = text.length;
  while (length > 0 && measure(text.slice(0, length) + rest) > width) length--;
  return text.slice(0, length);
}

/** The whole name in one or two lines, if it fits, broken at a hyphen. */
function getWhole(parts: readonly string[], width: number) {
  const name = parts.join("-");
  if (measure(name) <= width) return name;
  let best: { text: string; widest: number } | undefined;
  for (let at = 1; at < parts.length; at++) {
    const first = `${parts.slice(0, at).join("-")}-`;
    const second = parts.slice(at).join("-");
    const widest = Math.max(measure(first), measure(second));
    if (widest <= width && widest < (best?.widest ?? Infinity)) {
      best = { text: `${first}\n${second}`, widest };
    }
  }
  return best?.text;
}

/** Ways to cut a name, best first. Its last word is whole in all of them. */
function* getCuts(parts: readonly string[], width: number) {
  const last = parts[parts.length - 1];
  if (measure(last) > width) {
    // The last word needs both lines.
    let from = 0;
    while (measure(last.slice(from)) > width) from++;
    const head = parts
      .slice(0, -1)
      .map((part) => `${part}-`)
      .join("");
    // Not just one letter alone in the first line.
    while (
      from < last.length / 2 &&
      measure(head + last.slice(0, from + 1)) <= width
    ) {
      from++;
    }
    const rest = last.slice(0, from);
    const isWhole = measure(head + rest) <= width;
    const start = isWhole ? head : `${getStart(head, `…${rest}`, width)}…`;
    yield `${start}${rest}\n${last.slice(from)}`;
    return;
  }

  let words = 1;
  while (
    words < parts.length - 1 &&
    measure(parts.slice(-words - 1).join("-")) <= width
  ) {
    words++;
  }
  /** The end of the first line, after the cut: nothing, words or letters. */
  const ends = [
    (head: string) => [head.length],
    (head: string) =>
      [...head.matchAll(/-(?=.)/g)].map(({ index }) => index + 1).reverse(),
    (head: string) => Array.from(head, (_, at) => head.length - 2 - at),
  ];
  for (const getEnds of ends) {
    for (let count = words; count > 0; count--) {
      const head = `${parts.slice(0, -count).join("-")}-`;
      const tail = parts.slice(-count).join("-");
      for (const at of getEnds(head)) {
        const end = `…${head.slice(at)}`;
        const start = getStart(head.slice(0, at), end, width);
        if (start) yield `${start}${end}\n${tail}`;
      }
    }
  }
  // Names that differ in several places: a bit of every word.
  for (let length = 6; length > 0; length--) {
    const head = parts.slice(0, -1).map((part) => part.slice(0, length));
    const first = `${head.join("-")}…`;
    if (measure(first) <= width) yield `${first}\n${last}`;
  }
}

/**
 * What the tiles of one list say, with a line break in it. Names that would
 * look the same after the cut are cut somewhere else.
 */
export function cutNames(names: readonly string[], width: number) {
  const shown = names.map((name) => getWhole(name.split("-"), width));
  const cuts = new Map<number, Iterator<string, void>>();
  /** Those that have no other way left. */
  const done = new Set<number>();
  let open = shown.flatMap((text, at) => (text ? [] : at));

  while (open.length > 0) {
    for (const at of open) {
      const ways = cuts.get(at) ?? getCuts(names[at].split("-"), width);
      cuts.set(at, ways);
      const next = ways.next().value;
      if (next) shown[at] = next;
      else done.add(at);
    }
    open = [...Map.groupBy(cuts.keys(), (at) => shown[at]).values()]
      .filter((group) => group.length > 1)
      .flat()
      .filter((at) => !done.has(at));
  }
  return shown.map((text, at) => text ?? names[at]);
}
