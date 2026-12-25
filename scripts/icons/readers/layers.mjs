/**
 * Builds a record from drawn layers and a formula for how each one moves.
 * Both flat styles of Kubai go through here.
 */
import { toKeyframes } from "./keyframes.mjs";
import { getBounds, isOn, round, scalePath, toLines } from "./paths.mjs";

/** A layer at rest. gx and gy reshape a path, w is how much of it is drawn. */
export const atRest = {
  x: 0,
  y: 0,
  r: 0,
  s: 1,
  sx: 1,
  sy: 1,
  gx: 1,
  gy: 1,
  a: 1,
  w: 1,
};

const places = { x: 2, y: 2, rotate: 1, opacity: 2 };
const isMoved = (pose, keys) =>
  keys.some((key) => pose[key] !== undefined && pose[key] !== atRest[key]);

/** How far a value may be from the formula, for a drawing of this width. */
const getTolerances = (width) => ({
  x: width / 340,
  y: width / 340,
  rotate: 0.7,
  scale: 0.014,
  scaleX: 0.014,
  scaleY: 0.014,
  opacity: 0.06,
  pathLength: 0.025,
  strokeOpacity: 0.1,
  gx: 0.025,
  gy: 0.025,
});

export function createLayers({ ms, hints, width, restPoses = {}, getPose }) {
  const tolerances = getTolerances(width);
  const middle = [width / 2, width / 2];
  const getRest = (name) => ({ ...atRest, ...restPoses[name] });
  const poseAt = (name, time) => ({ ...getRest(name), ...getPose(name, time) });
  /** Moments to look at when a question is about the whole motion. */
  const moments = Array.from({ length: 13 }, (_, index) =>
    index === 0 ? undefined : (index / 13) * ms,
  );

  /** The pose, with what a layer takes from the group around everything. */
  function getFull(name, time, isInMask) {
    const isEnd = time === undefined || time >= ms;
    const own = isEnd ? getRest(name) : poseAt(name, time);
    if (isInMask || isEnd) return own;
    const all = poseAt("all", time);
    const isBent = isMoved(own, ["gx", "gy"]);
    return {
      ...own,
      ...(!isBent && { gx: all.gx, gy: all.gy, o: own.o }),
      bend: isBent ? own.o : all.o,
      w: Math.min(own.w, all.w),
    };
  }

  const cache = new Map();
  /** The variants a layer needs. `d` is given when its path takes part. */
  function getMotion(name, { d, isInMask = false, tone = 1 } = {}) {
    const key = JSON.stringify([name, d, isInMask, tone]);
    if (cache.has(key)) return cache.get(key);
    let origin;
    let bend;
    let turns = 0;
    let isUneven = false;
    function getValues(time) {
      const pose = getFull(name, time === 0 ? 1e-6 : time, isInMask);
      origin ??= pose.o;
      bend ??= pose.bend ?? pose.o;
      const [scaleX, scaleY] = [pose.s * pose.sx, pose.s * pose.sy];
      if (Math.abs(scaleX - scaleY) > 0.002) isUneven = true;
      if (time < ms) turns = Math.round(pose.r / 360) * 360;
      return {
        x: pose.x,
        y: pose.y,
        rotate: time < ms ? pose.r : turns,
        scaleX,
        scaleY,
        opacity: Math.min(1, Math.max(0, pose.a)),
        ...(d && {
          pathLength: Math.min(1, Math.max(0, pose.w)),
          // The round end of a line that isn't drawn yet would show as a dot.
          strokeOpacity: pose.w < 0.01 ? 0 : tone,
          gx: pose.gx,
          gy: pose.gy,
        }),
      };
    }
    const wanted = Object.fromEntries(
      Object.keys(getValues(0)).map((value) => [value, tolerances[value]]),
    );
    const found = toKeyframes(getValues, ms, wanted, hints);
    const motion = found && writeMotion(found);
    cache.set(key, motion);
    return motion;

    function writeMotion({ names, times, easing, frames }) {
      let [first, last] = [0, frames.length - 1];
      const rest = getValues(ms);
      const isSame = (a, b) =>
        names.every((value) => Math.abs(a[value] - b[value]) < 1e-3);
      while (
        last - first > 1 &&
        isSame(frames[first], rest) &&
        isSame(frames[first + 1], rest)
      ) {
        first++;
      }
      while (last - first > 1 && isSame(frames[last - 1], frames[last])) last--;
      const [start, end] = [times[first], times[last]];
      const shown = frames.slice(first, last + 1);
      const moments = times
        .slice(first, last + 1)
        .map((time) => round((time - start) / (end - start)));
      const eases = easing.slice(first, last);
      const isEven = moments.every(
        (time, index) => Math.abs(time - index / (moments.length - 1)) < 0.004,
      );
      const isOneEase = new Set(eases.map((ease) => String(ease))).size === 1;
      const timing = {
        duration: round(((end - start) * ms) / 1000, 2),
        ...(start > 0 && { delay: round((start * ms) / 1000, 2) }),
        ...(!isEven && { times: moments }),
        ease: isOneEase ? eases[0] : eases,
      };

      const normal = {};
      const animate = {};
      const put = (value, restValue, list) => {
        const isStill = list.every((item) => item === restValue);
        if (isStill) return;
        normal[value] = restValue;
        animate[value] = list;
      };
      for (const value of names) {
        if (value === "scaleY" && !isUneven && names.includes("scaleX")) {
          continue;
        }
        if (value === "gx" || value === "gy") continue;
        const label = value === "scaleX" && !isUneven ? "scale" : value;
        put(
          label,
          value === "rotate" ? 0 : round(rest[value], places[label]),
          shown.map((frame) => round(frame[value], places[label])),
        );
      }
      if (d && (names.includes("gx") || names.includes("gy"))) {
        const write = (gx, gy) => scalePath(d, gx, gy, bend ?? middle);
        put(
          "d",
          write(1, 1),
          shown.map(({ gx, gy }) => write(gx, gy)),
        );
      }
      if (Object.keys(animate).length === 0) return undefined;
      const turned = animate.rotate && animate.rotate.at(-1) !== 0;
      const needsOrigin = ["rotate", "scale", "scaleX", "scaleY"].some(
        (value) => value in animate,
      );
      const [x, y] = origin ?? middle;
      return {
        // Turning and an uneven scale only add up when each has its own part.
        isNested: "rotate" in animate && "scaleX" in animate,
        style: needsOrigin && {
          ...((x !== middle[0] || y !== middle[1]) && {
            originX: `${round(x, 2)}px`,
            originY: `${round(y, 2)}px`,
          }),
          transformBox: "view-box",
        },
        variants: {
          normal,
          animate: {
            ...animate,
            transition: timing,
            ...(turned && { transitionEnd: { rotate: 0 } }),
          },
        },
      };
    }
  }

  const pick = ({ normal, animate }, test) => {
    const keep = (pose) =>
      Object.fromEntries(
        Object.entries(pose).filter(
          ([key]) => key === "transition" || test(key),
        ),
      );
    const { transitionEnd, ...values } = animate;
    return {
      normal: keep(normal),
      animate: {
        ...keep(values),
        ...(transitionEnd && test("rotate") && { transitionEnd }),
      },
    };
  };

  /** A path that moves as its layer does. */
  function toPart(name, attrs, options = {}) {
    const hasLine = attrs.strokeWidth !== undefined || options.hasLine;
    const motion = getMotion(name, {
      ...options,
      d: attrs.d,
      tone: options.tone,
    });
    if (!motion) return { tag: "path", attrs };
    const { style, isNested } = motion;
    let { variants } = motion;
    if (!hasLine) {
      const isLine = (key) => key === "pathLength" || key === "strokeOpacity";
      variants = pick(variants, (key) => !isLine(key));
    }
    if (Object.keys(variants.normal).length === 0)
      return { tag: "path", attrs };
    const inner = { ...attrs };
    if ("d" in variants.normal) inner.d = variants.normal.d;
    const part = (parts, extra) => ({
      ...parts,
      ...(style && { style }),
      variants: extra,
    });
    if (isNested) {
      const isScale = (key) => key.startsWith("scale");
      const isPath = (key) =>
        ["d", "pathLength", "strokeOpacity"].includes(key);
      return {
        ...part(
          { tag: "g" },
          pick(variants, (k) => !isScale(k) && !isPath(k)),
        ),
        children: [
          part(
            { tag: "path", attrs: inner },
            pick(variants, (k) => isScale(k) || isPath(k)),
          ),
        ],
      };
    }
    // Moving replaces a transform the path already has, so it goes around.
    if (
      attrs.transform &&
      (style || "x" in variants.normal || "y" in variants.normal)
    ) {
      if ("d" in variants.normal || "pathLength" in variants.normal) {
        throw new Error("a moved path that is also drawn");
      }
      return {
        ...part({ tag: "g" }, variants),
        children: [{ tag: "path", attrs }],
      };
    }
    return part({ tag: "path", attrs: inner }, variants);
  }

  function getMatrix(pose) {
    const [x, y] = pose.o ?? middle;
    const angle = (pose.r * Math.PI) / 180;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const [a, b] = [pose.s * pose.sx, pose.s * pose.sy];
    return ([px, py]) => {
      const [u, v] = [(px - x) * a, (py - y) * b];
      return [cos * u - sin * v + x + pose.x, sin * u + cos * v + y + pose.y];
    };
  }
  /** Where a shape is at a moment, as lines in the place of the drawing. */
  function place(shape, time, { isInMask = false, withAll = false } = {}) {
    const { clip } = shape;
    const pose = getFull(shape.name, time, isInMask);
    if (pose.a < 0.02) return undefined;
    if (pose.w < 0.02 && !shape.isFilled) return undefined;
    const isBent = pose.gx !== 1 || pose.gy !== 1;
    const d = isBent
      ? scalePath(shape.d, pose.gx, pose.gy, pose.bend ?? pose.o ?? middle)
      : shape.d;
    const own = getMatrix(pose);
    const all = withAll && time !== undefined && getMatrix(poseAt("all", time));
    const inner = shape.matrix ?? ((point) => point);
    const move = (point) => (all ? all(own(inner(point))) : own(inner(point)));
    const lines = toLines(d).map((line) => line.map(move));
    const grown = (shape.width ?? 0) / 2;
    const [x0, y0, x1, y1] = getBounds(lines.flat());
    let bounds = [x0 - grown, y0 - grown, x1 + grown, y1 + grown];
    if (clip) {
      const edge = getBounds(toLines(clip).flat().map(move));
      bounds = bounds.map((value, index) =>
        index < 2 ? Math.max(value, edge[index]) : Math.min(value, edge[index]),
      );
    }
    return {
      lines,
      bounds,
      isFilled: shape.isFilled,
      width: shape.width ?? 0,
    };
  }

  /** Some layers are hidden at rest and wait for another look of the icon. */
  const isEverSeen = (name) =>
    moments.some((time) => getFull(name, time).a >= 0.02);

  const touched = new Map();
  /** Whether a shape ever covers some of another one. */
  function isCutBy(shape, cutter) {
    const key = JSON.stringify([shape, cutter]);
    if (!touched.has(key)) touched.set(key, look());
    return touched.get(key);

    function look() {
      const step = width / 96;
      return moments.some((time) => {
        const [a, b] = [
          place(shape, time),
          place(cutter, time, { isInMask: true }),
        ];
        if (!a || !b) return false;
        const from = [0, 1].map((i) => Math.max(a.bounds[i], b.bounds[i]));
        const to = [2, 3].map((i) => Math.min(a.bounds[i], b.bounds[i]));
        for (let x = from[0] + step / 2; x < to[0]; x += step) {
          for (let y = from[1] + step / 2; y < to[1]; y += step) {
            if (isOn(a.lines, [x, y], a) && isOn(b.lines, [x, y], b))
              return true;
          }
        }
        return false;
      });
    }
  }

  /** How far the drawing reaches past its box, at rest and while it moves. */
  function getReach(shapes) {
    const reach = (time) =>
      Math.max(
        0,
        ...shapes.flatMap((shape) => {
          const placed = place(shape, time, { withAll: true });
          if (!placed) return [];
          const [x0, y0, x1, y1] = placed.bounds;
          return [-x0, -y0, x1 - width, y1 - width];
        }),
      );
    return { rest: reach(), moving: Math.max(...moments.slice(1).map(reach)) };
  }

  /**
   * Puts the pieces on top of each other. A piece's cutters are parts drawn in
   * black that take a gap out of it.
   */
  function assemble(pieces, extraDefs = []) {
    const masks = new Map();
    const box = {
      x: -width / 4,
      y: -width / 4,
      width: width * 1.5,
      height: width * 1.5,
    };
    const defs = [...extraDefs];
    function getMask(cutters) {
      const key = JSON.stringify(cutters);
      if (!masks.has(key)) {
        const id = masks.size === 0 ? "gap" : `gap-${masks.size + 1}`;
        masks.set(key, id);
        defs.push({
          tag: "mask",
          attrs: { id, maskUnits: "userSpaceOnUse", ...box },
          children: [
            { tag: "rect", attrs: { ...box, fill: "#fff", stroke: "none" } },
            ...cutters.map(({ part, own = [] }) => addHoles(part, own)),
          ],
        });
      }
      return `url(#${masks.get(key)})`;
    }
    const addHoles = (part, own) =>
      own.length > 0
        ? {
            ...part,
            attrs: {
              ...part.attrs,
              mask: getMask(own.map((hole) => ({ part: hole }))),
            },
          }
        : part;
    const drawn = [];
    let group;
    for (const { part, cutters = [], own = [] } of pieces) {
      const mask = cutters.length > 0 ? getMask(cutters) : undefined;
      const inner = addHoles(part, own);
      if (!mask) {
        drawn.push(inner);
        group = undefined;
      } else if (group?.mask === mask) {
        group.children.push(inner);
      } else {
        group = { mask, children: [inner] };
        drawn.push(group);
      }
    }
    const parts = drawn.map((item) => {
      if (!item.mask) return item;
      const [only, ...others] = item.children;
      const isPlain = others.length === 0 && !only.variants && !only.attrs.mask;
      return isPlain && !only.attrs.transform
        ? { ...only, attrs: { ...only.attrs, mask: item.mask } }
        : { tag: "g", attrs: { mask: item.mask }, children: item.children };
    });
    const all = getMotion("all");
    const wrapped = !all
      ? parts
      : all.isNested
        ? [
            {
              tag: "g",
              style: all.style,
              variants: pick(all.variants, (key) => !key.startsWith("scale")),
              children: [
                {
                  tag: "g",
                  style: all.style,
                  variants: pick(all.variants, (key) =>
                    key.startsWith("scale"),
                  ),
                  children: parts,
                },
              ],
            },
          ]
        : [
            {
              tag: "g",
              ...(all.style && { style: all.style }),
              variants: all.variants,
              children: parts,
            },
          ];
    return [
      ...(defs.length > 0 ? [{ tag: "defs", children: defs }] : []),
      ...wrapped,
    ];
  }

  return { toPart, isCutBy, isEverSeen, getReach, assemble, getMotion };
}

/** The middle of some paths, from their outermost points. */
export function getMiddle(paths) {
  const [x0, y0, x1, y1] = getBounds(
    paths.flatMap(({ d, matrix = (point) => point }) =>
      toLines(d).flat().map(matrix),
    ),
  );
  return [round((x0 + x1) / 2, 2), round((y0 + y1) / 2, 2)];
}

/** Reads "translate(..) scale(..)" as a way to move a point. */
export function toMatrix(transform) {
  const steps = [...transform.matchAll(/(\w+)\(([^)]*)\)/g)].map(
    ([, name, text]) => {
      const n = text
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (name === "translate") return ([x, y]) => [x + n[0], y + (n[1] ?? 0)];
      if (name === "scale") return ([x, y]) => [x * n[0], y * (n[1] ?? n[0])];
      if (name === "rotate") {
        const [angle, cx = 0, cy = 0] = [(n[0] * Math.PI) / 180, n[1], n[2]];
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        return ([x, y]) => [
          cos * (x - cx) - sin * (y - cy) + cx,
          sin * (x - cx) + cos * (y - cy) + cy,
        ];
      }
      if (name === "matrix") {
        const [a, b, c, d, e, f] = n;
        return ([x, y]) => [a * x + c * y + e, b * x + d * y + f];
      }
      throw new Error(`the transform ${name}`);
    },
  );
  return (point) => steps.reduceRight((moved, step) => step(moved), point);
}
