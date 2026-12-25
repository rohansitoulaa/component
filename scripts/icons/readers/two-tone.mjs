/**
 * Reads Kubai's two-tone icons: solid layers on a canvas of 16, and a pose for
 * each layer. Kubai holds that pose while an icon is hovered. Here it is part
 * of one pass that ends at rest. The timing follows packages/core/src/duotone.js
 * of kubai-icons, which is MIT, copyright (c) 2026 Kubai087 and the Kubai Icons
 * contributors.
 */
import { overshoot, settleDown, toCurve } from "./keyframes.mjs";
import { atRest, createLayers } from "./layers.mjs";
import { round } from "./paths.mjs";

const width = 16;
/** The second tone, as a part of the text colour. */
const light = 0.4;
/** How long the pose stays before everything goes back. */
const hold = 120;
const back = 360;
/** A clip that lets nothing through. */
const nothing = "M0 0";
const moving = ["x", "y", "r", "s", "sx", "sy", "a", "w"];

const arrive = toCurve(overshoot);
const leave = toCurve(settleDown);
const inOut = toCurve([0.65, 0, 0.35, 1]);

/**
 * The value on the way through some points. Points that go on the same way are
 * one stretch, so it only slows down where it turns or waits.
 */
function follow(points, progress) {
  const last = points.length - 1;
  const place = Math.min(last - 1e-9, Math.max(0, progress * last));
  const way = (index) => Math.sign(points[index + 1] - points[index]);
  let from = Math.floor(place);
  let to = from + 1;
  const now = way(from);
  while (now !== 0 && from > 0 && way(from - 1) === now) from--;
  while (now !== 0 && to < last && way(to) === now) to++;
  const curve = to === last ? arrive : inOut;
  const part = curve((place - from) / (to - from));
  return points[from] + (points[to] - points[from]) * part;
}

export function readTwoTone(source) {
  const icon = JSON.parse(source);
  const moves = icon.moves ?? {};
  const restPoses = Object.fromEntries(
    Object.entries(moves).map(([name, move]) => [name, move.rest ?? {}]),
  );
  const counts = Object.values(moves).flatMap((move) =>
    moving.map((key) => [move[key]].flat().length),
  );
  const steps = Math.max(1, ...counts);
  const out = icon.ms ?? 480 + 110 * (steps - 1);
  function getPose(name, time) {
    const move = moves[name];
    if (!move) return {};
    const rest = { ...atRest, ...move.rest };
    const pose = { o: move.o };
    for (const key of moving) {
      if (!(key in move) && !(move.rest && key in move.rest)) continue;
      const points = [rest[key], ...[move[key] ?? rest[key]].flat()];
      pose[key] =
        time <= out + hold
          ? follow(points, Math.min(1, time / out))
          : points.at(-1) +
            (rest[key] - points.at(-1)) * leave((time - out - hold) / back);
    }
    return pose;
  }

  /** Whether the pose at the end is another one than the resting drawing. */
  const isAway = Object.keys(moves).some((name) => {
    const end = { ...atRest, ...getPose(name, out) };
    const rest = { ...atRest, ...restPoses[name] };
    return moving.some((key) => Math.abs(end[key] - rest[key]) > 1e-3);
  });
  const ms = isAway ? out + hold + back : out;
  const stops = Array.from(
    { length: steps - 1 },
    (_, i) => (out * (i + 1)) / steps,
  );
  const layers = createLayers({
    ms,
    hints: [...stops, out, out + hold],
    width,
    restPoses,
    getPose,
  });
  const drawn = icon.layers.map((layer, index) => ({
    ...layer,
    name: String(layer.n ?? index),
    part: layer.part ?? `#${index}`,
    // Icons on a square are drawn a little larger, their lines are not.
    lineWidth: layer.sw && round(layer.sw / getScale(icon), 3),
  }));

  const extraDefs = [];
  const toShape = ({ name, d, sw, lineWidth, clip }, extra = 0) => ({
    name,
    d,
    clip,
    isFilled: !sw,
    width: (lineWidth ?? 0) + extra,
  });
  /** A layer in black, a little larger, to take a gap out of another one. */
  function toCutter(layer, extra) {
    const { d, sw, lineWidth, name } = layer;
    const size = round((lineWidth ?? 0) + extra);
    return layers.toPart(
      name,
      {
        d,
        ...(sw ? { fill: "none" } : { fill: "#000" }),
        ...(size > 0 && { stroke: "#000", strokeWidth: size }),
      },
      { isInMask: true, hasLine: Boolean(sw) },
    );
  }

  /** The holes a layer has of its own, in black. */
  const getHoles = ({ cut = [] }) =>
    cut.map((hole) => ({
      tag: "path",
      attrs: {
        d: hole.d,
        ...(hole.sw
          ? {
              fill: "none",
              stroke: "#000",
              strokeWidth: round(hole.sw / getScale(icon)),
            }
          : { fill: "#000" }),
      },
    }));
  const clipIds = new Map();
  /** Limits a layer to a shape that moves with it. */
  function getClip({ clip }) {
    if (!clip) return undefined;
    if (!clipIds.has(clip)) {
      const id = clipIds.size === 0 ? "edge" : `edge-${clipIds.size + 1}`;
      clipIds.set(clip, id);
      extraDefs.push({
        tag: "clipPath",
        attrs: { id },
        children: [{ tag: "path", attrs: { d: clip } }],
      });
    }
    return `url(#${clipIds.get(clip)})`;
  }

  const pieces = drawn.map((layer, index) => {
    // Only there to take a gap out of the others.
    if (layer.clip === nothing || !layers.isEverSeen(layer.name)) {
      return undefined;
    }
    const { name, d, sw, tone, lineWidth } = layer;
    const cutters = [];
    for (const later of drawn.slice(index + 1)) {
      if (later.gap && later.part !== layer.part) {
        const extra = (later.gap * 2) / getScale(icon);
        if (
          layers.isCutBy(toShape(layer), {
            ...toShape(later, extra),
            clip: undefined,
          })
        ) {
          cutters.push({ part: toCutter(later, extra) });
        }
      } else if (later.tone === "b") {
        // What is under a see-through layer would shine through it.
        if (layers.isCutBy(toShape(layer), toShape(later))) {
          const { attrs, ...part } = toCutter(later, 0);
          const edge = later.clip && { clipPath: getClip(later) };
          cutters.push({
            part: { ...part, attrs: { ...attrs, ...edge } },
            own: getHoles(later),
          });
        }
      }
    }
    const isLight = tone === "b";
    const part = layers.toPart(
      name,
      {
        d,
        ...(sw && {
          fill: "none",
          stroke: "currentColor",
          strokeWidth: lineWidth,
        }),
        ...(isLight && { [sw ? "strokeOpacity" : "fillOpacity"]: light }),
        ...(layer.clip && { clipPath: getClip(layer) }),
      },
      { tone: isLight ? light : 1 },
    );
    return { part, cutters, own: getHoles(layer) };
  });

  const parts = layers.assemble(pieces.filter(Boolean), extraDefs);
  const scale = getScale(icon);
  const reach = layers.getReach(
    drawn.filter(({ clip }) => clip !== nothing).map((layer) => toShape(layer)),
  );
  const past = round((1 - 1 / scale) * 8);
  const isLarge = scale !== 1;
  const defs = parts.filter(({ tag }) => tag === "defs");
  const shown = parts.filter(({ tag }) => tag !== "defs");
  return {
    record: {
      svg: {
        viewBox: "0 0 16 16",
        fill: "currentColor",
        stroke: "none",
        strokeWidth: "0",
        strokeLinecap: "round",
        strokeLinejoin: "round",
      },
      ...(Math.max(reach.rest, reach.moving) > past + 0.02 && {
        overflow: true,
      }),
      children: isLarge
        ? [
            ...defs,
            {
              tag: "g",
              attrs: { transform: "translate(-0.667 -0.667) scale(1.0833)" },
              children: shown,
            },
          ]
        : parts,
    },
    reach: { rest: reach.rest - past, moving: reach.moving - past },
    ms,
  };
}

const getScale = ({ key }) => (key === "square" ? 13 / 12 : 1);
