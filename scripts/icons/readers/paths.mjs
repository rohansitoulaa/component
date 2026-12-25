/** Path data as numbers: enough to measure a drawing and to reshape it. */

const sizes = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
export const round = (value, places = 3) => Number(value.toFixed(places)) || 0;

/** The flags of an arc may be written without spaces, so it is read by hand. */
function readArguments(text, command) {
  const pattern = /[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/iy;
  const flag = /[\s,]*([01])/y;
  const found = [];
  let at = 0;
  for (;;) {
    const isFlag = command === "a" && [3, 4].includes(found.length % 7);
    const reader = isFlag ? flag : pattern;
    reader.lastIndex = at;
    const match = reader.exec(text);
    if (!match) break;
    found.push(Number(match[1]));
    at = reader.lastIndex;
  }
  if (text.slice(at).trim() !== "") throw new Error(`the path data ${text}`);
  return found;
}

/** An arc as curves, by the steps in the SVG standard. */
function arcToCurves(x1, y1, [rx, ry, turn, isLarge, isSwept, x2, y2]) {
  if (rx === 0 || ry === 0) return [["L", x2, y2]];
  if (x1 === x2 && y1 === y2) return [];
  const angle = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [dx, dy] = [(x1 - x2) / 2, (y1 - y2) / 2];
  const x = cos * dx + sin * dy;
  const y = cos * dy - sin * dx;
  let [a, b] = [Math.abs(rx), Math.abs(ry)];
  const grow = Math.sqrt(Math.max(1, (x / a) ** 2 + (y / b) ** 2));
  a *= grow;
  b *= grow;
  const below = (a * y) ** 2 + (b * x) ** 2;
  const root = Math.sqrt(Math.max(0, ((a * b) ** 2 - below) / below));
  const side = isLarge === isSwept ? -root : root;
  const [cx, cy] = [(side * a * y) / b, (-side * b * x) / a];
  const start = Math.atan2((y - cy) / b, (x - cx) / a);
  let sweep = Math.atan2((-y - cy) / b, (-x - cx) / a) - start;
  if (isSwept && sweep < 0) sweep += 2 * Math.PI;
  if (!isSwept && sweep > 0) sweep -= 2 * Math.PI;

  const count = Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-6);
  const step = sweep / count;
  const reach = (4 / 3) * Math.tan(step / 4);
  const place = (u, v) => [
    cos * a * u - sin * b * v + cos * cx - sin * cy + (x1 + x2) / 2,
    sin * a * u + cos * b * v + sin * cx + cos * cy + (y1 + y2) / 2,
  ];
  return Array.from({ length: count }, (_, index) => {
    const from = start + index * step;
    const to = from + step;
    return [
      "C",
      ...place(
        Math.cos(from) - reach * Math.sin(from),
        Math.sin(from) + reach * Math.cos(from),
      ),
      ...place(
        Math.cos(to) + reach * Math.sin(to),
        Math.sin(to) - reach * Math.cos(to),
      ),
      ...place(Math.cos(to), Math.sin(to)),
    ];
  });
}

const read = new Map();

/** Path data as moves, lines and curves between points of the drawing. */
export function toSegments(d) {
  if (read.has(d)) return read.get(d);
  const segments = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let handle;
  for (const [, letter, text] of d.matchAll(
    /([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi,
  )) {
    const command = letter.toLowerCase();
    const isRelative = letter === command;
    const size = sizes[command];
    const numbers = readArguments(text, command);
    if (command === "z") {
      segments.push(["Z"]);
      [x, y] = [startX, startY];
      handle = undefined;
      continue;
    }
    if (numbers.length === 0 || numbers.length % size !== 0) {
      throw new Error(`the path data ${letter}${text}`);
    }
    for (let at = 0; at < numbers.length; at += size) {
      const own = numbers.slice(at, at + size);
      const move = (value, index) =>
        isRelative ? value + (index % 2 === 0 ? x : y) : value;
      const points = own.map(move);
      let added;
      if (command === "h") {
        added = [["L", isRelative ? x + own[0] : own[0], y]];
      } else if (command === "v") {
        added = [["L", x, isRelative ? y + own[0] : own[0]]];
      } else if (command === "a") {
        const end = isRelative ? [x + own[5], y + own[6]] : own.slice(5);
        added = arcToCurves(x, y, [...own.slice(0, 5), ...end]);
      } else if (command === "c") {
        added = [["C", ...points]];
      } else if (command === "s") {
        const from = handle?.kind === "C" ? handle.point : [x, y];
        added = [["C", ...from, ...points]];
      } else if (command === "q" || command === "t") {
        const middle =
          command === "q"
            ? points.slice(0, 2)
            : handle?.kind === "Q"
              ? handle.point
              : [x, y];
        const end = points.slice(-2);
        const toward = (from, to) => from + (2 / 3) * (to - from);
        added = [
          [
            "C",
            toward(x, middle[0]),
            toward(y, middle[1]),
            toward(end[0], middle[0]),
            toward(end[1], middle[1]),
            ...end,
          ],
        ];
        handle = {
          kind: "Q",
          point: [2 * end[0] - middle[0], 2 * end[1] - middle[1]],
        };
      } else {
        added = [[command === "m" && at === 0 ? "M" : "L", ...points]];
      }
      for (const segment of added) segments.push(segment);
      const last = segments.at(-1);
      [x, y] = last.slice(-2);
      if (last[0] === "M") [startX, startY] = [x, y];
      if (command === "c" || command === "s") {
        handle = { kind: "C", point: [2 * x - last[3], 2 * y - last[4]] };
      } else if (command !== "q" && command !== "t") {
        handle = undefined;
      }
    }
  }
  read.set(d, segments);
  return segments;
}

/** The path made narrower or lower around a point. Its line keeps its width. */
export function scalePath(d, scaleX, scaleY, [x, y]) {
  return toSegments(d)
    .map(([letter, ...points]) => {
      const moved = points.map((value, index) =>
        index % 2 === 0
          ? round(x + (value - x) * scaleX, 2)
          : round(y + (value - y) * scaleY, 2),
      );
      return `${letter}${moved.join(" ")}`;
    })
    .join("");
}

const lines = new Map();

/** The path as lists of points close together, one for each stretch. */
export function toLines(d) {
  if (lines.has(d)) return lines.get(d);
  const found = [];
  let line;
  let start;
  for (const [letter, ...p] of toSegments(d)) {
    if (letter === "M" || !line) {
      if (letter === "M") start = p;
      line = [start];
      found.push(line);
      if (letter === "M") continue;
    }
    const [x, y] = line.at(-1);
    if (letter === "L") line.push(p);
    if (letter === "Z") {
      line.push(start);
      line = undefined;
    }
    if (letter === "C") {
      for (let step = 1; step <= 8; step++) {
        const t = step / 8;
        const u = 1 - t;
        const at = (from, a, b, to) =>
          u ** 3 * from + 3 * u * u * t * a + 3 * u * t * t * b + t ** 3 * to;
        line.push([at(x, p[0], p[2], p[4]), at(y, p[1], p[3], p[5])]);
      }
    }
  }
  lines.set(d, found);
  return found;
}

export function getBounds(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Whether a point is inside the closed shape, or on its line. */
export function isOn(pathLines, [x, y], { isFilled, width = 0 }) {
  let winding = 0;
  for (const points of pathLines) {
    for (let index = 0; index < points.length; index++) {
      const isLast = index === points.length - 1;
      if (isLast && !isFilled && points.length > 1) break;
      const [ax, ay] = points[index];
      const [bx, by] = points[isLast ? 0 : index + 1];
      if (width > 0) {
        const [dx, dy] = [bx - ax, by - ay];
        const length = dx * dx + dy * dy;
        const along = length ? ((x - ax) * dx + (y - ay) * dy) / length : 0;
        const t = Math.min(1, Math.max(0, along));
        const far = Math.hypot(x - ax - t * dx, y - ay - t * dy);
        if (far <= width / 2) return true;
      }
      if (isFilled && ay <= y !== by <= y) {
        if (ax + ((y - ay) / (by - ay)) * (bx - ax) > x) {
          winding += by > ay ? 1 : -1;
        }
      }
    }
  }
  return winding !== 0;
}
