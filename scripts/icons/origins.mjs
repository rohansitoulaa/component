/**
 * Checks where the drawings in the icon collection come from.
 *
 *   node scripts/icons/origins.mjs <sources> <refs> <report.json> [only this library]
 *   node scripts/icons/origins.mjs excluded     writes docs/icons/excluded.json
 *
 * <sources> holds the cloned libraries (lucide-animated, animateicons, kubai).
 * <refs> holds unpacked official npm packages, one folder each: lucide-static@<version>,
 * feather-icons@…, @hugeicons__core-free-icons@…, @tabler__icons@… and so on.
 *
 * Each drawing is turned into points along its lines and compared with every reference by
 * position, so rewritten path data still matches. The files are read as text: TSX is parsed
 * and evaluated by the small interpreter below, and nothing from the libraries is run.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const GRID = 160; // cells across
const CELL = 0.2; // units per cell, on a 24-unit canvas
const EDGE = 4; // units kept outside the canvas on each side
const REACH = 0.3; // how far apart two lines may be and still count as the same
const STEP = 0.12; // units between points along a line

// ---------------------------------------------------------------- Geometry

const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/** Path data as numbered commands. Arc flags may be written without a space after them. */
function commands(d) {
  const out = [];
  const token = /([a-zA-Z])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)|[\s,]+|\+/y;
  let i = 0;
  let cmd = "";
  while (i < d.length) {
    const letter = /[\s,]*([a-zA-Z])/y;
    letter.lastIndex = i;
    const l = letter.exec(d);
    if (l) {
      cmd = l[1];
      i = letter.lastIndex;
      if (cmd.toLowerCase() === "z") {
        out.push([cmd]);
        continue;
      }
    }
    const args = [];
    const want = ARGS[cmd.toLowerCase()];
    if (!want) break;
    while (args.length < want && i < d.length) {
      const flag =
        cmd.toLowerCase() === "a" && (args.length === 3 || args.length === 4);
      if (flag) {
        const f = /[\s,]*([01])/y;
        f.lastIndex = i;
        const m = f.exec(d);
        if (!m) return out;
        args.push(+m[1]);
        i = f.lastIndex;
        continue;
      }
      token.lastIndex = i;
      const m = token.exec(d);
      if (!m || m[1]) break;
      i = token.lastIndex;
      if (m[2]) args.push(+m[2]);
    }
    if (args.length < want) break;
    out.push([cmd, ...args]);
    if (cmd === "m") cmd = "l";
    if (cmd === "M") cmd = "L";
  }
  return out;
}

function arc(x1, y1, rx, ry, turn, large, sweep, x2, y2, add) {
  if (!rx || !ry) return add(x2, y2);
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (turn * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const px = cos * dx + sin * dy;
  const py = -sin * dx + cos * dy;
  const grow = (px * px) / (rx * rx) + (py * py) / (ry * ry);
  if (grow > 1) {
    rx *= Math.sqrt(grow);
    ry *= Math.sqrt(grow);
  }
  const top = rx * rx * ry * ry - rx * rx * py * py - ry * ry * px * px;
  const k =
    (large === sweep ? -1 : 1) *
    Math.sqrt(Math.max(0, top / (rx * rx * py * py + ry * ry * px * px || 1)));
  const qx = (k * rx * py) / ry;
  const qy = (-k * ry * px) / rx;
  const cx = cos * qx - sin * qy + (x1 + x2) / 2;
  const cy = sin * qx + cos * qy + (y1 + y2) / 2;
  const from = Math.atan2((py - qy) / ry, (px - qx) / rx);
  let by = Math.atan2((-py - qy) / ry, (-px - qx) / rx) - from;
  if (!sweep && by > 0) by -= 2 * Math.PI;
  if (sweep && by < 0) by += 2 * Math.PI;
  const n = Math.max(2, Math.ceil((Math.abs(by) * Math.max(rx, ry)) / 0.3));
  for (let i = 1; i <= n; i++) {
    const a = from + (by * i) / n;
    add(
      cx + rx * Math.cos(a) * cos - ry * Math.sin(a) * sin,
      cy + rx * Math.cos(a) * sin + ry * Math.sin(a) * cos,
    );
  }
}

/** Path data as a list of polylines. */
function pathLines(d) {
  const lines = [];
  let line = [];
  let [x, y, sx, sy, bx, by, last] = [0, 0, 0, 0, 0, 0, ""];
  const add = (a, b) => {
    line.push([a, b]);
    x = a;
    y = b;
  };
  const curve = (x1, y1, x2, y2, x3, y3) => {
    const [x0, y0] = [x, y];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const u = 1 - t;
      add(
        u * u * u * x0 +
          3 * u * u * t * x1 +
          3 * u * t * t * x2 +
          t * t * t * x3,
        u * u * u * y0 +
          3 * u * u * t * y1 +
          3 * u * t * t * y2 +
          t * t * t * y3,
      );
    }
    bx = x2;
    by = y2;
  };
  for (const [cmd, ...a] of commands(d)) {
    const c = cmd.toLowerCase();
    const ox = cmd === c ? x : 0;
    const oy = cmd === c ? y : 0;
    if (c === "m") {
      if (line.length) lines.push(line);
      line = [];
      add(ox + a[0], oy + a[1]);
      [sx, sy] = [x, y];
    } else if (c === "z") {
      add(sx, sy);
      lines.push(line);
      line = [[sx, sy]];
    } else if (c === "l") add(ox + a[0], oy + a[1]);
    else if (c === "h") add(ox + a[0], y);
    else if (c === "v") add(x, oy + a[0]);
    else if (c === "c")
      curve(ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]);
    else if (c === "s") {
      const smooth = "cs".includes(last) && last;
      curve(
        smooth ? 2 * x - bx : x,
        smooth ? 2 * y - by : y,
        ox + a[0],
        oy + a[1],
        ox + a[2],
        oy + a[3],
      );
    } else if (c === "q" || c === "t") {
      const smooth = "qt".includes(last) && last;
      const qx = c === "q" ? ox + a[0] : smooth ? 2 * x - bx : x;
      const qy = c === "q" ? oy + a[1] : smooth ? 2 * y - by : y;
      const [ex, ey] =
        c === "q" ? [ox + a[2], oy + a[3]] : [ox + a[0], oy + a[1]];
      curve(
        x + (2 / 3) * (qx - x),
        y + (2 / 3) * (qy - y),
        ex + (2 / 3) * (qx - ex),
        ey + (2 / 3) * (qy - ey),
        ex,
        ey,
      );
      bx = qx;
      by = qy;
    } else if (c === "a")
      arc(x, y, a[0], a[1], a[2], a[3], a[4], ox + a[5], oy + a[6], add);
    last = c;
  }
  if (line.length) lines.push(line);
  return lines.filter((l) => l.length > 1 || lines.length === 1);
}

function shapeLines(tag, a) {
  const n = (k, or = 0) =>
    Number.isFinite(Number.parseFloat(a[k])) ? Number.parseFloat(a[k]) : or;
  if (tag === "path") return typeof a.d === "string" ? pathLines(a.d) : [];
  if (tag === "line")
    return [
      [
        [n("x1"), n("y1")],
        [n("x2"), n("y2")],
      ],
    ];
  if (tag === "circle" || tag === "ellipse") {
    const rx = tag === "circle" ? n("r") : n("rx");
    const ry = tag === "circle" ? n("r") : n("ry");
    return [
      Array.from({ length: 49 }, (_, i) => [
        n("cx") + rx * Math.cos((i * Math.PI) / 24),
        n("cy") + ry * Math.sin((i * Math.PI) / 24),
      ]),
    ];
  }
  if (tag === "polyline" || tag === "polygon") {
    const v =
      String(a.points || "")
        .match(/-?(?:\d+\.?\d*|\.\d+)/g)
        ?.map(Number) || [];
    const pts = [];
    for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]);
    if (tag === "polygon" && pts.length) pts.push(pts[0]);
    return pts.length ? [pts] : [];
  }
  if (tag === "rect") {
    const [x, y, w, h] = [n("x"), n("y"), n("width"), n("height")];
    const rx = Math.min(n("rx", n("ry")), w / 2);
    const ry = Math.min(n("ry", n("rx")), h / 2);
    const r = `a${rx} ${ry} 0 0 1`;
    return pathLines(
      `M${x + rx} ${y}h${w - 2 * rx}${r} ${rx} ${ry}v${h - 2 * ry}${r} ${-rx} ${ry}h${2 * rx - w}${r} ${-rx} ${-ry}v${2 * ry - h}${r} ${rx} ${-ry}z`,
    );
  }
  return [];
}

const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const SAME = [1, 0, 0, 1, 0, 0];

function matrix(text) {
  let m = SAME;
  for (const [, fn, list] of String(text || "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = list
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    const t = (a[0] * Math.PI) / 180;
    if (fn === "matrix") m = multiply(m, a);
    if (fn === "translate") m = multiply(m, [1, 0, 0, 1, a[0], a[1] || 0]);
    if (fn === "scale") m = multiply(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    if (fn === "rotate") {
      const [cx, cy] = [a[1] || 0, a[2] || 0];
      m = multiply(
        multiply(multiply(m, [1, 0, 0, 1, cx, cy]), [
          Math.cos(t),
          Math.sin(t),
          -Math.sin(t),
          Math.cos(t),
          0,
          0,
        ]),
        [1, 0, 0, 1, -cx, -cy],
      );
    }
  }
  return m;
}

/** Elements as evenly spaced points on a 24-unit canvas. */
function drawing(shapes, viewBox = [0, 0, 24, 24]) {
  const [vx, vy, vw, vh] = viewBox;
  const k = 24 / Math.max(vw, vh);
  const parts = [];
  for (const { tag, attrs, m = SAME } of shapes) {
    const pts = [];
    for (const line of shapeLines(tag, attrs)) {
      const at = line.map(([x, y]) => [
        (m[0] * x + m[2] * y + m[4] - vx) * k,
        (m[1] * x + m[3] * y + m[5] - vy) * k,
      ]);
      let left = 0;
      pts.push(at[0]);
      for (let i = 1; i < at.length; i++) {
        const [ax, ay] = at[i - 1];
        const [bx, by] = at[i];
        const len = Math.hypot(bx - ax, by - ay);
        let s = STEP - left;
        for (; s <= len; s += STEP)
          pts.push([ax + ((bx - ax) * s) / len, ay + ((by - ay) * s) / len]);
        left = len - (s - STEP);
      }
    }
    if (pts.length) parts.push(pts);
  }
  return parts;
}

const cellOf = ([x, y]) => {
  const cx = Math.round((x + EDGE) / CELL);
  const cy = Math.round((y + EDGE) / CELL);
  return cx < 0 || cy < 0 || cx >= GRID || cy >= GRID ? -1 : cy * GRID + cx;
};
const NEAR = [];
for (let y = -2; y <= 2; y++)
  for (let x = -2; x <= 2; x++)
    if (Math.hypot(x, y) * CELL <= REACH) NEAR.push(y * GRID + x);

function prepare(parts) {
  const cells = parts.map((p) => Int32Array.from(p.map(cellOf)));
  const all = Int32Array.from(cells.flatMap((c) => [...c]));
  const near = new Uint8Array(GRID * GRID);
  for (const c of all)
    if (c >= 0)
      for (const n of NEAR)
        if (c + n >= 0 && c + n < near.length) near[c + n] = 1;
  return { cells, all, near };
}
const share = (cells, near) => {
  let hit = 0;
  for (let i = 0; i < cells.length; i++)
    if (cells[i] >= 0 && near[cells[i]]) hit++;
  return cells.length ? hit / cells.length : 0;
};

/** Stretches a drawing to a common box, so a copy that was only moved or resized still matches. */
function fitted(parts) {
  const all = parts.flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const x0 = xs.reduce((a, b) => Math.min(a, b), 1e9);
  const y0 = ys.reduce((a, b) => Math.min(a, b), 1e9);
  const size =
    Math.max(
      xs.reduce((a, b) => Math.max(a, b), -1e9) - x0,
      ys.reduce((a, b) => Math.max(a, b), -1e9) - y0,
    ) || 1;
  return parts.map((p) =>
    p.map(([x, y]) => [((x - x0) * 20) / size + 2, ((y - y0) * 20) / size + 2]),
  );
}

// ---------------------------------------------------------------- Reading SVG

function readSvg(text) {
  const shapes = [];
  const stack = [SAME];
  let box = [0, 0, 24, 24];
  let hidden = 0;
  for (const [, close, tag, body, self] of text
    .replace(/<!--[\s\S]*?-->/g, "")
    .matchAll(
      /<(\/?)([\w:]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g,
    )) {
    if (["defs", "clipPath", "mask"].includes(tag))
      hidden += close ? -1 : self ? 0 : 1;
    if (close) {
      if (tag === "g") stack.pop();
      continue;
    }
    const attrs = Object.fromEntries(
      [...body.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(
        (m) => [m[1], m[2] ?? m[3]],
      ),
    );
    if (tag === "svg" && attrs.viewBox)
      box = attrs.viewBox.split(/[\s,]+/).map(Number);
    const m = multiply(stack.at(-1), matrix(attrs.transform));
    if (tag === "g" && !self) stack.push(m);
    // Icon sets often add an empty square to hold the size.
    else if (
      !hidden &&
      !(attrs.fill === "none" && attrs.stroke === "none") &&
      !/^M0 0h24v24H0z$/i.test(attrs.d || "") &&
      !(
        tag === "rect" &&
        Number(attrs.width) === box[2] &&
        attrs.fill === "none" &&
        !attrs.stroke
      )
    )
      shapes.push({ tag, attrs, m });
  }
  return { shapes, box };
}

// ---------------------------------------------------------------- Reading TSX

const K = ts.SyntaxKind;
class Scope {
  constructor(up) {
    this.up = up;
    this.vars = new Map();
  }
  get(name) {
    if (this.vars.has(name)) return this.vars.get(name);
    if (this.up) return this.up.get(name);
    throw new Error(`unknown name ${name}`);
  }
}
class Returned {
  constructor(value) {
    this.value = value;
  }
}

/** The <svg> an icon component draws at rest. Only the syntax these files use is supported. */
export function readTsx(file) {
  const tree = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  let component;

  const bind = (name, value, scope) => {
    if (ts.isIdentifier(name)) return void scope.vars.set(name.text, value);
    if (ts.isArrayBindingPattern(name))
      return name.elements.forEach(
        (e, i) => ts.isOmittedExpression(e) || bind(e.name, value?.[i], scope),
      );
    const used = new Set();
    for (const e of name.elements) {
      if (e.dotDotDotToken) {
        bind(
          e.name,
          Object.fromEntries(
            Object.entries(value || {}).filter(([k]) => !used.has(k)),
          ),
          scope,
        );
        continue;
      }
      const key = (e.propertyName || e.name).text;
      used.add(key);
      bind(
        e.name,
        value?.[key] === undefined && e.initializer
          ? read(e.initializer, scope)
          : value?.[key],
        scope,
      );
    }
  };
  const closure =
    (params, body, scope) =>
    (...args) => {
      const inner = new Scope(scope);
      params.forEach((p, i) =>
        bind(
          p.name,
          args[i] === undefined && p.initializer
            ? read(p.initializer, inner)
            : args[i],
          inner,
        ),
      );
      if (!ts.isBlock(body)) return read(body, inner);
      const r = block(body.statements, inner);
      return r instanceof Returned ? r.value : undefined;
    };
  const block = (list, scope) => {
    for (const s of list) {
      const r = statement(s, scope);
      if (r instanceof Returned) return r;
    }
  };
  const statement = (s, scope) => {
    if (ts.isVariableStatement(s))
      for (const d of s.declarationList.declarations)
        bind(d.name, d.initializer && read(d.initializer, scope), scope);
    else if (ts.isReturnStatement(s))
      return new Returned(s.expression && read(s.expression, scope));
    else if (ts.isIfStatement(s))
      return read(s.expression, scope)
        ? statement(s.thenStatement, scope)
        : s.elseStatement && statement(s.elseStatement, scope);
    else if (ts.isBlock(s)) return block(s.statements, new Scope(scope));
    else if (ts.isFunctionDeclaration(s))
      scope.vars.set(s.name.text, closure(s.parameters, s.body, scope));
    else if (ts.isExpressionStatement(s) && !/displayName/.test(s.getText()))
      read(s.expression, scope);
  };
  const list = (nodes, scope) =>
    nodes
      .filter((n) => !ts.isOmittedExpression(n))
      .flatMap((n) =>
        ts.isSpreadElement(n) ? read(n.expression, scope) : [read(n, scope)],
      );
  const MATH = {
    [K.PlusToken]: (a, b) => a + b,
    [K.MinusToken]: (a, b) => a - b,
    [K.AsteriskToken]: (a, b) => a * b,
    [K.SlashToken]: (a, b) => a / b,
    [K.PercentToken]: (a, b) => a % b,
    [K.LessThanToken]: (a, b) => a < b,
    [K.GreaterThanToken]: (a, b) => a > b,
    [K.LessThanEqualsToken]: (a, b) => a <= b,
    [K.GreaterThanEqualsToken]: (a, b) => a >= b,
    [K.EqualsEqualsToken]: (a, b) => (a ?? null) === (b ?? null),
    [K.ExclamationEqualsToken]: (a, b) => (a ?? null) !== (b ?? null),
    [K.EqualsEqualsEqualsToken]: (a, b) => a === b,
    [K.ExclamationEqualsEqualsToken]: (a, b) => a !== b,
  };
  const read = (n, scope) => {
    if (
      ts.isParenthesizedExpression(n) ||
      ts.isAsExpression(n) ||
      ts.isNonNullExpression(n) ||
      ts.isSatisfiesExpression(n) ||
      ts.isAwaitExpression(n)
    )
      return read(n.expression, scope);
    if (ts.isStringLiteralLike(n)) return n.text;
    if (ts.isNumericLiteral(n)) return Number(n.text);
    if (n.kind === K.TrueKeyword) return true;
    if (n.kind === K.FalseKeyword) return false;
    if (n.kind === K.NullKeyword) return null;
    if (ts.isIdentifier(n))
      return n.text === "undefined" ? undefined : scope.get(n.text);
    if (ts.isRegularExpressionLiteral(n)) return /:/g; // only used to clean up useId
    if (ts.isTemplateExpression(n))
      return (
        n.head.text +
        n.templateSpans
          .map((t) => read(t.expression, scope) + t.literal.text)
          .join("")
      );
    if (ts.isPrefixUnaryExpression(n))
      return n.operator === K.ExclamationToken
        ? !read(n.operand, scope)
        : n.operator === K.MinusToken
          ? -read(n.operand, scope)
          : +read(n.operand, scope);
    if (ts.isArrayLiteralExpression(n)) return list(n.elements, scope);
    if (ts.isObjectLiteralExpression(n)) {
      const o = {};
      for (const p of n.properties) {
        if (ts.isSpreadAssignment(p))
          Object.assign(o, read(p.expression, scope));
        else if (ts.isShorthandPropertyAssignment(p))
          o[p.name.text] = scope.get(p.name.text);
        else if (ts.isPropertyAssignment(p))
          o[
            ts.isComputedPropertyName(p.name)
              ? read(p.name.expression, scope)
              : p.name.text
          ] = read(p.initializer, scope);
      }
      return o;
    }
    if (ts.isArrowFunction(n) || ts.isFunctionExpression(n))
      return closure(n.parameters, n.body, scope);
    if (ts.isConditionalExpression(n))
      return read(n.condition, scope)
        ? read(n.whenTrue, scope)
        : read(n.whenFalse, scope);
    if (ts.isPropertyAccessExpression(n))
      return read(n.expression, scope)?.[n.name.text];
    if (ts.isElementAccessExpression(n))
      return read(n.expression, scope)?.[read(n.argumentExpression, scope)];
    if (ts.isBinaryExpression(n)) {
      const op = n.operatorToken.kind;
      if (op === K.EqualsToken) return read(n.right, scope);
      const a = read(n.left, scope);
      if (op === K.AmpersandAmpersandToken) return a && read(n.right, scope);
      if (op === K.BarBarToken) return a || read(n.right, scope);
      if (op === K.QuestionQuestionToken) return a ?? read(n.right, scope);
      if (MATH[op]) return MATH[op](a, read(n.right, scope));
    }
    if (ts.isCallExpression(n)) {
      if (ts.isPropertyAccessExpression(n.expression)) {
        const o = read(n.expression.expression, scope);
        const f = o?.[n.expression.name.text];
        if (typeof f === "function")
          return f.apply(o, list(n.arguments, scope));
        if (n.questionDotToken || n.expression.questionDotToken)
          return undefined;
      } else {
        const f = read(n.expression, scope);
        if (typeof f === "function") return f(...list(n.arguments, scope));
      }
    }
    if (
      ts.isJsxElement(n) ||
      ts.isJsxSelfClosingElement(n) ||
      ts.isJsxFragment(n)
    )
      return jsx(n, scope);
    throw new Error(`cannot read ${K[n.kind]}: ${n.getText().slice(0, 60)}`);
  };
  const jsx = (n, scope) => {
    const inside = (list) =>
      list
        .flatMap((c) =>
          ts.isJsxText(c)
            ? []
            : ts.isJsxExpression(c)
              ? c.expression
                ? [read(c.expression, scope)].flat(9)
                : []
              : [jsx(c, scope)].flat(),
        )
        .filter((c) => c && typeof c === "object");
    if (ts.isJsxFragment(n)) return inside(n.children);
    const open = ts.isJsxElement(n) ? n.openingElement : n;
    const attrs = {};
    for (const a of open.attributes.properties) {
      if (ts.isJsxSpreadAttribute(a))
        Object.assign(attrs, read(a.expression, scope));
      else
        attrs[a.name.getText()] =
          !a.initializer ||
          (ts.isStringLiteral(a.initializer)
            ? a.initializer.text
            : read(a.initializer.expression, scope));
    }
    const children = ts.isJsxElement(n) ? inside(n.children) : [];
    const tag = open.tagName.getText().replace(/^(motion|m)\./, "");
    if (/^[A-Z]/.test(tag)) {
      if (["AnimatePresence", "LazyMotion", "Fragment"].includes(tag))
        return children;
      return read(open.tagName, scope)({ ...attrs, children });
    }
    return { tag, attrs, children };
  };

  const top = new Scope();
  const nothing = () => undefined;
  const globals = {
    Math,
    Number,
    Object,
    Array,
    String,
    Infinity,
    motion: {},
    domMin: 0,
    easeInOut: 0,
    easeOut: 0,
    useAnimation: () => ({ start: nothing, stop: nothing, set: nothing }),
    useRef: (v) => ({ current: v }),
    useState: (v) => [v, nothing],
    useCallback: (f) => f,
    useMemo: (f) => f(),
    useId: () => "id",
    useReducedMotion: () => false,
    useEffect: nothing,
    useImperativeHandle: nothing,
    cubicBezier: nothing,
    cn: nothing,
    memo: (f) => f,
    forwardRef: (f) => (component = f),
  };
  for (const [k, v] of Object.entries(globals)) top.vars.set(k, v);
  block(tree.statements, top);

  const shapes = [];
  let box;
  const walk = (node, m, draw) => {
    if (node.tag === "svg" && !box) {
      box = String(node.attrs.viewBox || "0 0 24 24")
        .split(/[\s,]+/)
        .map(Number);
      draw = true;
    }
    if (["defs", "clipPath", "mask"].includes(node.tag)) return;
    const own = multiply(m, matrix(node.attrs.transform));
    if (draw && !["svg", "g", "text"].includes(node.tag))
      shapes.push({ tag: node.tag, attrs: node.attrs, m: own });
    for (const c of node.children || []) walk(c, own, draw);
  };
  walk([component({}, null)].flat()[0], SAME, false);
  return { shapes, box };
}

// ---------------------------------------------------------------- Comparing

/** Every different drawing in the reference packages whose folder name matches. */
export function references(refs, match) {
  const seen = new Map();
  const files = (dir) =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap((e) =>
        e.isDirectory()
          ? files(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      );
  for (const pack of fs
    .readdirSync(refs, { withFileTypes: true })
    .filter((e) => e.isDirectory() && match.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))) {
    for (const file of files(path.join(refs, pack))) {
      if (/phosphor.*[\\/](thin|light|bold)[\\/]/.test(file)) continue; // the same shapes in other weights
      const text = /\.(svg|js)$/.test(file)
        ? fs.readFileSync(file, "utf8")
        : "";
      const js = (name, body) => ({
        name,
        art: {
          box: [0, 0, 24, 24],
          shapes: [...body.matchAll(/\["(\w+)", \{([\s\S]*?)\}\]/g)].map(
            ([, tag, list]) => ({
              tag,
              attrs: Object.fromEntries(
                [...list.matchAll(/(\w+): "([^"]*)"/g)].map((m) => [
                  m[1],
                  m[2],
                ]),
              ),
            }),
          ),
        },
      });
      const name = path.basename(file).replace(/(Icon)?\.\w+$/, "");
      let found = [];
      if (file.endsWith(".svg")) found = [{ name, art: readSvg(text) }];
      else if (/Icon\.js$/.test(file)) found = [js(name, text)];
      // The 1.x Hugeicons packages keep every icon in one file.
      else if (file.endsWith("index.js"))
        found = text
          .split(/^const /m)
          .slice(1)
          .map((t) => js(t.slice(0, t.indexOf(" ")).replace(/Icon$/, ""), t));
      for (const { name, art } of found) {
        if (!art.shapes.length) continue;
        const key = JSON.stringify([
          art.box,
          art.shapes.map((s) => [
            s.tag,
            s.m,
            ...[
              "d",
              "points",
              "x",
              "y",
              "x1",
              "y1",
              "x2",
              "y2",
              "cx",
              "cy",
              "r",
              "rx",
              "ry",
              "width",
              "height",
            ].map((k) => s.attrs[k]),
          ]),
        ]);
        if (!seen.has(key))
          seen.set(key, {
            name,
            pack,
            file: path.relative(refs, file).replaceAll("\\", "/"),
            art,
          });
      }
    }
  }
  return [...seen.values()];
}

/** The closest reference: ours = how much of our drawing it covers, theirs = the reverse. */
export function closest(art, refs, { fit = false } = {}) {
  const parts = drawing(art.shapes, art.box);
  if (!parts.length) return null;
  const mine = prepare(fit ? fitted(parts) : parts);
  let best = null;
  for (const r of refs) {
    const slot = fit ? "fit" : "flat";
    if (!r[slot]) {
      const p = drawing(r.art.shapes, r.art.box);
      r[slot] = p.length
        ? prepare(fit ? fitted(p) : p)
        : { all: [], near: new Uint8Array(GRID * GRID) };
    }
    const ours = share(mine.all, r[slot].near);
    if (ours < 0.3 || (best && ours + 1 <= best.ours + best.theirs)) continue;
    const theirs = share(r[slot].all, mine.near);
    if (!best || ours + theirs > best.ours + best.theirs)
      best = { ours, theirs, ref: r };
  }
  if (!best) return { ours: 0, theirs: 0 };
  const near = best.ref[fit ? "fit" : "flat"].near;
  const same = mine.cells.filter((c) => share(c, near) >= 0.95).length;
  return {
    ours: +best.ours.toFixed(3),
    theirs: +best.theirs.toFixed(3),
    parts: `${same}/${mine.cells.length}`,
    name: best.ref.name,
    pack: best.ref.pack,
    file: best.ref.file,
  };
}

// Every drawing the comparison did not call the same (0.97 both ways) was looked at beside its
// nearest reference on 2026-12-25. These are that drawing with strokes added, removed or shifted.
const EDITS = {
  "lucide-animated":
    "airplane ambulance battery binary bot-message-square bot calendar-days car concierge-bell connect construction cup-soda delete maximize-2 party-popper send server truck",
  "animateicons-lu":
    "bike bitcoin check database-arrow-down database-arrow-up database-backup database-check database database-minus database-plus database-search database-x database-zap disc-album mail-open phone",
  "animateicons-hu": "mail-open-0-1 tag-0-1",
};
const UNKNOWN =
  "Not a Lucide drawing, and the library doesn't say where it comes from";
const EXCLUDED = {
  "lucide-animated-alarm-clock": UNKNOWN,
  "lucide-animated-attach-file": UNKNOWN,
  "lucide-animated-cart": UNKNOWN,
  "lucide-animated-discord": UNKNOWN,
  "lucide-animated-flask": UNKNOWN,
  "lucide-animated-syringe": UNKNOWN,
  "animateicons-lu-twitter":
    "Font Awesome's X logo (CC BY 4.0), used by the library without credit",
};
const TITANIC =
  "The repo has no licence file, and its ISC label doesn't clearly cover the artwork";

function writeExcluded() {
  const docs = path.join(import.meta.dirname, "../../docs/icons");
  const ids = JSON.parse(
    fs.readFileSync(path.join(docs, "index.json"), "utf8"),
  ).map((e) => e.id);
  const missing = Object.keys(EXCLUDED).filter((id) => !ids.includes(id));
  if (missing.length)
    throw new Error(`not in index.json: ${missing.join(", ")}`);
  const list = ids.flatMap((id) =>
    EXCLUDED[id]
      ? [{ id, reason: EXCLUDED[id] }]
      : id.startsWith("titanic-")
        ? [{ id, reason: TITANIC }]
        : [],
  );
  // Others leave icons out too, for how they look. Those entries stay.
  const file = path.join(docs, "excluded.json");
  const own = new Set([...Object.values(EXCLUDED), TITANIC]);
  const kept = JSON.parse(fs.readFileSync(file, "utf8")).filter(
    ({ reason }) => !own.has(reason),
  );
  fs.writeFileSync(file, `${JSON.stringify([...list, ...kept], null, 2)}\n`);
  process.stdout.write(
    `excluded.json: ${list.length} written, ${kept.length} kept\n`,
  );
}

function main([sources, refs, report, only]) {
  if (sources === "excluded") return writeExcluded();
  const names = (dir, end) =>
    fs
      .readdirSync(path.join(sources, dir))
      .filter((f) => f.endsWith(end))
      .map((f) => f.slice(0, -end.length));
  const tsx = (dir, end) =>
    names(dir, end).map((slug) => [
      slug,
      readTsx(path.join(sources, dir, slug + end)),
    ]);
  const json = (dir, shapes, box) =>
    names(dir, ".json").map((slug) => [
      slug,
      {
        box,
        shapes: shapes(
          JSON.parse(
            fs.readFileSync(path.join(sources, dir, `${slug}.json`), "utf8"),
          ),
        ),
      },
    ]);

  const lucide = references(refs, /^(lucide-static|feather-icons)@/);
  const huge = references(refs, /^@hugeicons__/);
  const others = references(
    refs,
    /^(?!lucide-static|feather-icons|@hugeicons__)/,
  );
  console.log(
    `references: ${lucide.length} Lucide and Feather, ${huge.length} Hugeicons, ${others.length} other`,
  );

  const all = fs.existsSync(report)
    ? JSON.parse(fs.readFileSync(report, "utf8"))
    : {};
  const run = (label, icons, set, options) => {
    if (only && !label.startsWith(only)) return;
    all[label] = Object.fromEntries(
      icons.map(([slug, art]) => [slug, closest(art, set, options)]),
    );
    const score = Object.values(all[label]).map((c) =>
      c ? Math.min(c.ours, c.theirs) : 0,
    );
    console.log(
      label,
      icons.length,
      "same:",
      score.filter((s) => s >= 0.97).length,
      "close:",
      score.filter((s) => s >= 0.85 && s < 0.97).length,
      "other:",
      score.filter((s) => s < 0.85).length,
    );
  };
  run("lucide-animated", tsx("lucide-animated/icons", ".tsx"), lucide);
  run("animateicons-lu", tsx("animateicons/icons/lucide", "-icon.tsx"), lucide);
  run("animateicons-hu", tsx("animateicons/icons/huge", "-icon.tsx"), huge);
  const line = json(
    "kubai/icons-line",
    (j) =>
      j.w["2"].o.map((l) => ({
        tag: "path",
        attrs: { d: l.d },
        m: matrix(l.tf),
      })),
    [0, 0, 24, 24],
  );
  const duo = json(
    "kubai/icons-duotone",
    (j) => j.layers.map((l) => ({ tag: "path", attrs: { d: l.d } })),
    [0, 0, 16, 16],
  );
  const every = [
    ...lucide.filter((r) => r.pack === lucide[0].pack),
    ...huge,
    ...others,
  ];
  run("kubai-line", line, every);
  run("kubai-line, moved or resized", line, every, { fit: true });
  run("kubai-two-tone", duo, every);
  run("kubai-two-tone, moved or resized", duo, every, { fit: true });
  for (const [label, edits] of Object.entries(EDITS)) {
    const known = new Set(edits.split(" "));
    const open = Object.entries(all[label] || {}).filter(
      ([slug, c]) =>
        (!c || Math.min(c.ours, c.theirs) < 0.97) &&
        !known.has(slug) &&
        !EXCLUDED[`${label}-${slug}`],
    );
    console.log(
      label,
      "still to look at:",
      open.map(([slug]) => slug).join(" ") || "none",
    );
  }
  fs.writeFileSync(report, JSON.stringify(all, null, 1));
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1]))
  main(process.argv.slice(2));
