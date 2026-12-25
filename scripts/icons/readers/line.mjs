/**
 * Reads Kubai's line icons: layers on a canvas of 24 and the name of an effect
 * for some of them. The outline look at the regular width is what we take. The
 * effects follow packages/core/src/line-motion.js of kubai-icons, which is MIT,
 * copyright (c) 2026 Kubai087 and the Kubai Icons contributors. Each of them
 * ends at rest, and the ones that repeat run through once.
 */
import { createLayers, getMiddle, toMatrix } from "./layers.mjs";
import { round } from "./paths.mjs";

const width = 24;
const lineWidth = 2;
/** The clear band around a part that lies in front of others, on both sides. */
const band = 2 * (0.5 * lineWidth + 0.75);
const spring = 420;

const { PI, abs, cos, exp, max, min, sin, sqrt } = Math;
const within = (value) => min(1, max(0, value));
const easeOut = (u) => 1 - (1 - within(u)) ** 3;
const inOut = (u) =>
  u < 0.5 ? 4 * within(u) ** 3 : 1 - (2 - 2 * within(u)) ** 3 / 2;

/** A push that reaches 1 and dies away with a small swing back. */
function push(seconds, speed, damping) {
  if (seconds <= 0) return 0;
  const w = 2 * PI * speed;
  const swing = w * sqrt(1 - damping ** 2);
  const at = (t) => exp(-damping * w * t) * sin(swing * t);
  return at(seconds) / at(Math.atan(swing / (damping * w)) / swing);
}

/** From 1 to 0 with a little too much. */
function settle(seconds, speed = 2.2, damping = 0.55) {
  if (seconds <= 0) return 1;
  const w = 2 * PI * speed;
  const swing = w * sqrt(1 - damping ** 2);
  const turned = swing * seconds;
  return (
    exp(-damping * w * seconds) *
    (cos(turned) + ((damping * w) / swing) * sin(turned))
  );
}

const shaped = ["x", "y", "r", "s", "sx", "sy", "gx", "gy"];
const restOf = (key) => (["x", "y", "r"].includes(key) ? 0 : 1);
const countKeys = (spec) =>
  max(1, ...[...shaped, "a"].map((key) => [spec[key] ?? 0].flat().length));

/** Every effect: how long it takes, and the pose of a group at a moment. */
const effects = {
  bounce: {
    length: (p, count) => 720 + (p.by ? (count - 1) * (p.stagger ?? 90) : 0),
    pose(p, time, index) {
      const u = (time - (p.by ? index * (p.stagger ?? 90) : 0)) / 1000;
      const size = p.amp ?? 1.6;
      const lift = push(u - 0.07, 1.9, 0.45);
      const ready = u > 0 && u < 0.07 ? sin((PI * u) / 0.07) : 0;
      return {
        y: p.dir === "down" ? size * lift : -size * max(lift, -0.35),
        sx: 1 + 0.04 * ready,
        sy: 1 - 0.07 * ready + 0.03 * max(push(u - 0.07, 3.8, 0.5), -0.6),
      };
    },
  },
  beat: {
    length: () => 760,
    pose(p, time) {
      const size = p.amp ?? 0.12;
      const beat = (start) => {
        const u = (time - start) / 200;
        return u > 0 && u < 1 ? sin(PI * u) ** 2 : 0;
      };
      const tail = max(0, push((time - 420) / 1000, 3, 0.5));
      return { s: 1 + size * (beat(0) + 0.7 * beat(240)) + 0.015 * tail };
    },
  },
  wiggle: {
    length: (p) => 1000 + (p.delay ?? 0),
    pose(p, time) {
      const u = max(0, (time - (p.delay ?? 0)) / 1000);
      const size = (p.deg ?? 10) * exp(-3.6 * u) * within(u / 0.05);
      return { r: size * sin(2 * PI * (p.hz ?? 3) * u) };
    },
  },
  shake: {
    length: (p) => p.ms ?? 520,
    pose(p, time) {
      const u = within(time / (p.ms ?? 520));
      return { x: (p.x ?? 0.7) * sin(14 * PI * u) * sin(PI * u) };
    },
  },
  rotate: {
    length: (p) => (abs(p.deg ?? 360) >= 180 ? 1050 : 820),
    pose(p, time) {
      const angle = p.deg ?? 360;
      const isBig = abs(angle) >= 180;
      const left = isBig
        ? settle(time / 1000, 1.25, 0.62)
        : settle(time / 1000, 1.9, 0.5);
      const length = isBig ? 1050 : 820;
      return {
        r: angle * (1 - left),
        ...(p.dip && {
          s: 1 - p.dip * within(time / 50) * within((length - time) / 260),
        }),
      };
    },
  },
  flip: {
    length: (p) => 820 * (p.turns ?? 1),
    pose(p, time) {
      const turns = p.turns ?? 1;
      return { sx: cos(2 * PI * turns * inOut(time / (820 * turns))) };
    },
  },
  orbit: {
    length: (p) => 700 * (p.turns ?? 1),
    pose(p, time) {
      const turns = p.turns ?? 1;
      const angle = 2 * PI * turns * inOut(time / (700 * turns));
      const size = p.R ?? 0.9;
      return { x: size * sin(angle), y: 0.9 * size * (cos(angle) - 1) };
    },
  },
  draw: {
    isEach: true,
    length: (p, count) => 420 + (count - 1) * (p.stagger ?? 150),
    pose: (p, time, index) => ({
      w: easeOut((time - index * (p.stagger ?? 150)) / 380),
    }),
  },
  variable: {
    isEach: true,
    length: (p, count) => 580 + count * (p.step ?? 160),
    pose(p, time, index, count) {
      const step = p.step ?? 160;
      const dim = 0.25;
      const fade = (value) => within(value / 120);
      if (time < 120) return { a: 1 - (1 - dim) * fade(time) };
      const since = time - 120 - index * step;
      if (p.mode !== "iterative") return { a: dim + (1 - dim) * fade(since) };
      const lit = fade(since) - fade(since - step * 1.5);
      const allBack = fade(time - (440 + count * step));
      return { a: dim + (1 - dim) * max(lit, allBack) };
    },
  },
  from: {
    length: (p, count) =>
      760 + (p.delay ?? 0) + (p.by ? (count - 1) * (p.stagger ?? 80) : 0),
    pose(p, time, index) {
      const start = (p.delay ?? 0) + (p.by ? index * (p.stagger ?? 80) : 0);
      const u = max(0, (time - start) / 1000);
      const left = settle(u, p.hz, p.z);
      const pose = {};
      for (const key of shaped) {
        if (p[key] == null) continue;
        pose[key] = restOf(key) + (p[key] - restOf(key)) * left;
      }
      if (p.a != null) pose.a = p.a + (1 - p.a) * easeOut(u / 0.18);
      return pose;
    },
  },
  keys: {
    length: (p) =>
      p.ms
        ? p.ms + spring
        : 190 + (countKeys(p) - 1) * 150 + spring + (p.by ? 70 : 0),
    pose(p, time, index) {
      const t = time - (p.by ? index * (p.stagger ?? 70) : 0);
      const out = p.ms ?? 190 + (countKeys(p) - 1) * 150;
      const pose = {};
      for (const key of [...shaped, "a"]) {
        if (p[key] == null) continue;
        const home = key === "a" && p.ghost ? 0 : restOf(key);
        const points = [home, ...[p[key]].flat()];
        const last = points.at(-1);
        if (t <= 0) pose[key] = home;
        else if (t < out) pose[key] = goThrough(points, t / out);
        else if (key === "a") {
          pose.a = last + (home - last) * easeOut((t - out) / (0.6 * spring));
        } else pose[key] = home + (last - home) * settle((t - out) / 1000);
      }
      return pose;
    },
  },
  // Lines around a ball, seen from the front, while the ball turns.
  turn: {
    isEach: true,
    length: (p) => p.ms ?? 1100,
    pose(p, time, index) {
      const toWidth = (angle) => sin((angle * PI) / 180);
      const angle = p.at[index] + p.step * within(time / (p.ms ?? 1100));
      const [from, to] = p.edge ?? [70, 90];
      const off = abs(((angle + 540) % 360) - 180);
      return {
        gx: toWidth(angle) / toWidth(p.at[index]),
        a: 1 - within((off - from) / (to - from)),
      };
    },
  },
  // Pages that turn over, one after the other.
  leaf: {
    isEach: true,
    length: (p, count) => (p.ms ?? 560) + (count - 1) * (p.stagger ?? 200),
    pose(p, time, index) {
      const u = (time - index * (p.stagger ?? 200)) / (p.ms ?? 560);
      const isTurning = u > 0 && u < 1;
      return {
        [p.axis === "y" ? "gy" : "gx"]: cos(PI * inOut(within(u))),
        a: isTurning ? 1 : 0,
      };
    },
  },
  // A bar that wipes a picture away and draws it again on the way back.
  scan: {
    isEach: true,
    length: (p) => 2 * (p.ms ?? 460) + (p.hold ?? 200) + 120,
    pose(p, time, index) {
      const going = p.ms ?? 460;
      const wait = p.hold ?? 200;
      const isLow = p.axis === "y";
      const near = (isLow ? p.y0 : p.x0) ?? 3;
      const far = (isLow ? p.y1 : p.x1) ?? 21;
      const since = time - going - wait;
      const place =
        since < 0
          ? far + (near - far) * inOut(time / going)
          : near + (far - near) * inOut(since / going);
      if (index > 0) return { [isLow ? "clipY" : "clipX"]: place };
      const shown =
        since < 0
          ? within(time / 60) - within((time - going + 90) / 90)
          : within(since / 90) - within((since - going) / 120);
      return { [isLow ? "y" : "x"]: place - 12, a: max(0, shown) };
    },
  },
};

/** Through the points without stopping at the ones that go on the same way. */
function goThrough(points, progress) {
  const last = points.length - 1;
  const way = (index) => Math.sign(points[index + 1] - points[index]);
  let from = min(last - 1, Math.floor(progress * last));
  let to = from + 1;
  const now = way(from);
  while (now !== 0 && from > 0 && way(from - 1) === now) from--;
  while (now !== 0 && to < last && way(to) === now) to++;
  const u = (progress * last - from) / (to - from);
  const part = from === 0 ? easeOut(u) : inOut(u);
  return points[from] + (points[to] - points[from]) * part;
}

/** Two effects on the same part add up. */
function combine(a, b) {
  const pose = { ...a, ...b, o: b.o ?? a.o };
  for (const key of ["x", "y", "r"]) {
    if (key in a && key in b) pose[key] = a[key] + b[key];
  }
  for (const key of ["s", "sx", "sy", "gx", "gy", "a"]) {
    if (key in a && key in b) pose[key] = a[key] * b[key];
  }
  if ("w" in a && "w" in b) pose.w = min(a.w, b.w);
  return pose;
}

export function readLine(source) {
  const icon = JSON.parse(source);
  const drawn = icon.w["2"].o.map((layer) => ({
    ...layer,
    name: layer.key,
    isFilled: layer.k === "solid",
    size: round(lineWidth / (layer.sc ?? 1)),
    matrix: layer.tf && toMatrix(layer.tf),
  }));
  /* Some layers are only part of another look or width. Moving them moves
     nothing here, but a name that is in neither is a mistake. */
  const known = new Set(
    Object.values(icon.w)
      .flatMap((looks) => Object.values(looks).flat())
      .map(({ key }) => key),
  );
  const isDrawn = (name) => name === "all" || known.has(name);

  const specs = [icon.fx].flat().map((spec) => {
    const effect = effects[spec.t];
    if (!effect) throw new Error(`the effect ${spec.t}`);
    const isAll = spec.on === "all" || !spec.on;
    const named = isAll ? [["all"]] : spec.on.map((names) => [names].flat());
    const groups = spec.by || effect.isEach ? named : [named.flat()];
    for (const name of groups.flat()) {
      if (!isDrawn(name)) throw new Error(`no layer called ${name}`);
    }
    const origin = spec.oBadge
      ? getMiddle(drawn.filter(({ name }) => name === groups[0][0]))
      : spec.o;
    return { spec, effect, groups, origin };
  });
  const ms = max(
    ...specs.map(({ spec, effect, groups }) =>
      effect.length(spec, groups.length),
    ),
  );
  const restPoses = Object.fromEntries(
    drawn.filter(({ ghost }) => ghost).map(({ name }) => [name, { a: 0 }]),
  );

  function getPose(name, time) {
    let pose = {};
    for (const { spec, effect, groups, origin } of specs) {
      groups.forEach((names, index) => {
        if (!names.includes(name)) return;
        const own = effect.pose(spec, time, index, groups.length);
        pose = combine(pose, { ...own, o: origin });
      });
    }
    return pose;
  }

  const stops = specs.flatMap(({ spec, groups }) => {
    const step = spec.step ?? spec.stagger;
    const each = step ? groups.map((_, index) => index * step) : [];
    return [spec.delay, spec.ms, ...each].filter(Boolean);
  });
  const layers = createLayers({ ms, hints: stops, width, restPoses, getPose });

  /** What a later layer takes out of the ones under it, in black. */
  function getCutter(layer) {
    const { d, tf, k, cut, cutD, gap, occ, isFilled, name, matrix, sc } = layer;
    const place = tf && { transform: tf };
    const options = { isInMask: true };
    if (cutD) {
      return {
        shape: { name, d: cutD, isFilled: true, matrix },
        part: () =>
          layers.toPart(
            name,
            { d: cutD, fill: "#000", stroke: "none", ...place },
            options,
          ),
      };
    }
    if (cut) {
      return {
        shape: { name, d: cut.d, isFilled: false, width: cut.w },
        part: () =>
          layers.toPart(
            name,
            { d: cut.d, stroke: "#000", strokeWidth: cut.w },
            { ...options, hasLine: true },
          ),
      };
    }
    if (!gap && !occ) return undefined;
    const isSolid = isFilled || Boolean(occ);
    const total = k === "solid" ? band : lineWidth + band;
    const size = round(total / (sc ?? 1));
    return {
      shape: { name, d, isFilled: isSolid, width: total, matrix },
      part: () =>
        layers.toPart(
          name,
          {
            d,
            ...(isSolid && { fill: "#000" }),
            stroke: "#000",
            strokeWidth: size,
            ...place,
          },
          { ...options, hasLine: true },
        ),
    };
  }

  const toShape = ({ name, d, isFilled, matrix }) => ({
    name,
    d,
    isFilled,
    width: isFilled ? 0 : lineWidth,
    matrix,
  });
  const wrap = (part) => ({
    tag: "g",
    attrs: { clipPath: "url(#wipe)" },
    children: [part],
  });
  const wipes = getWipes();
  const pieces = drawn.map((layer, index) => {
    if (!layers.isEverSeen(layer.name)) return undefined;
    const cutters = drawn
      .slice(index + 1)
      .filter(({ part }) => part !== layer.part)
      .map(getCutter)
      .filter(
        (cutter) => cutter && layers.isCutBy(toShape(layer), cutter.shape),
      )
      .map((cutter) => ({ part: cutter.part() }));
    const { name, d, isFilled, size, cap, tf } = layer;
    const part = layers.toPart(
      name,
      {
        d,
        ...(isFilled && { fill: "currentColor", stroke: "none" }),
        ...(!isFilled && size !== lineWidth && { strokeWidth: size }),
        ...(cap === "butt" && { strokeLinecap: "butt" }),
        ...(tf && { transform: tf }),
      },
      { hasLine: !isFilled },
    );
    return { part: wipes.names.has(name) ? wrap(part) : part, cutters };
  });

  /** The edge that wipes a picture: a box that moves, and the rest is hidden. */
  function getWipes() {
    const found = specs.find(({ spec }) => spec.t === "scan");
    if (!found) return { names: new Set(), defs: [] };
    const names = new Set(found.groups.slice(1).flat());
    const isLow = found.spec.axis === "y";
    const key = isLow ? "clipY" : "clipX";
    const [first] = names;
    const mover = createLayers({
      ms,
      hints: stops,
      width,
      getPose: (_, time) => {
        const at = time < ms ? getPose(first, time)[key] - 30 : 0;
        return isLow ? { y: at } : { x: at };
      },
    });
    const box = { x: -6, y: -6, width: 36, height: 36 };
    const { variants } = mover.getMotion("wipe");
    const defs = [
      {
        tag: "clipPath",
        attrs: { id: "wipe" },
        children: [{ tag: "rect", attrs: box, variants }],
      },
    ];
    return { names, defs };
  }

  const reach = layers.getReach(drawn.map(toShape));
  return {
    record: {
      svg: {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: String(lineWidth),
        strokeLinecap: "round",
        strokeLinejoin: "round",
      },
      ...(max(reach.rest, reach.moving) > 0.02 && { overflow: true }),
      children: layers.assemble(pieces.filter(Boolean), wipes.defs),
    },
    reach,
    ms,
  };
}
