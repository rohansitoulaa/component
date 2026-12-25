import assert from "node:assert/strict";
import test from "node:test";
import { toKeyframes } from "../../scripts/icons/readers/keyframes.mjs";
import { readLine } from "../../scripts/icons/readers/line.mjs";
import { readMotionIcon } from "../../scripts/icons/readers/motion.mjs";
import {
  getBounds,
  scalePath,
  toLines,
  toSegments,
} from "../../scripts/icons/readers/paths.mjs";
import { readTwoTone } from "../../scripts/icons/readers/two-tone.mjs";

const box = "M2 2H14V14H2Z";
const small = "M6 6H10V10H6Z";
const line = "M4 12L20 12";

const getParts = (parts) =>
  parts.flatMap((part) => [part, ...getParts(part.children ?? [])]);
const getMoving = ({ children }) =>
  getParts(children).filter(({ variants }) => variants);

/** Every value has to end where it rests. */
function assertEndsAtRest(record) {
  const moving = getMoving(record);
  assert.ok(moving.length > 0);
  for (const { variants } of moving) {
    const { transition, transitionEnd = {}, ...values } = variants.animate;
    assert.ok(transition.duration > 0);
    for (const [key, frames] of Object.entries(values)) {
      const end = transitionEnd[key] ?? frames.at(-1);
      assert.equal(end, variants.normal[key], key);
      if (transition.times) {
        assert.equal(transition.times.length, frames.length);
      }
      if (typeof transition.ease[0] !== "number" && transition.ease.map) {
        assert.equal(transition.ease.length, frames.length - 1);
      }
    }
  }
}

const toTwoTone = (icon) => readTwoTone(JSON.stringify(icon)).record;
const toLine = (fx, layers) =>
  readLine(
    JSON.stringify({
      fx,
      w: { 2: { o: layers, f: [], x: [], a: [{ key: "elsewhere" }] } },
    }),
  ).record;

test("path data is read in every way it can be written", () => {
  // The flags of an arc may stand without anything between them.
  const [, arc] = toSegments("M0 0a5 5 0 0110 0");
  assert.equal(arc[0], "C");
  assert.deepEqual(toSegments("M1 1h2v3l-1-1z").slice(1), [
    ["L", 3, 1],
    ["L", 3, 4],
    ["L", 2, 3],
    ["Z"],
  ]);
  const circle = toLines("M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12Z").flat();
  assert.deepEqual(
    getBounds(circle).map((value) => Math.round(value * 100) / 100),
    [2, 2, 22, 22],
  );
  assert.equal(scalePath("M2 4L6 4", 0.5, 1, [4, 4]), "M3 4L5 4");
  assert.throws(() => toSegments("M1"), /path data/);
});

test("a few keyframes follow a formula, and a jump stays a jump", () => {
  const getValues = (ms) => ({ x: Math.sin((ms / 500) * 2 * Math.PI) });
  const wave = toKeyframes(getValues, 500, { x: 0.05 });
  assert.ok(wave.frames.length <= 7, `${wave.frames.length} keyframes`);
  const peak = Math.max(...wave.frames.map(({ x }) => x));
  assert.ok(peak > 0.97);

  const jump = toKeyframes((ms) => ({ x: ms < 250 ? 0 : 1 }), 500, { x: 0.05 });
  const at = jump.times.findIndex((time, i) => time === jump.times[i + 1]);
  assert.notEqual(at, -1);
  assert.equal(
    toKeyframes(() => ({ x: 1 }), 500, { x: 0.05 }),
    undefined,
  );
});

test("two-tone: a held pose goes back to rest", () => {
  const record = toTwoTone({
    key: "circle",
    layers: [
      { n: 0, d: box, tone: "b" },
      { n: 1, d: small },
      { n: 2, d: "M3 3L5 5", sw: 1.5 },
    ],
    moves: {
      1: { r: 20, y: -1, o: [8, 4] },
      2: { w: [0, 1] },
      all: { s: 1.1, sx: 0.9, r: 5 },
    },
  });
  assertEndsAtRest(record);
  const parts = getParts(record.children);
  const [light] = parts.filter(({ attrs }) => attrs?.fillOpacity);
  assert.equal(light.attrs.fillOpacity, 0.4);
  // An uneven scale and a turn on one part would slant it.
  for (const { variants } of getMoving(record)) {
    assert.ok(!("rotate" in variants.animate && "scaleX" in variants.animate));
  }
});

test("two-tone: gaps and see-through layers cut only what they cover", () => {
  const getMasks = (layers) =>
    getParts(toTwoTone({ layers, moves: { 0: { y: 1 } } }).children).filter(
      ({ tag }) => tag === "mask",
    );
  const cover = { d: small, gap: 0.75, part: "badge" };
  assert.equal(getMasks([{ d: box }, cover]).length, 1);
  assert.equal(getMasks([{ d: box }, { d: small, tone: "b" }]).length, 1);
  assert.equal(getMasks([{ d: "M0 0H2V2H0Z" }, cover]).length, 0);
  assert.equal(getMasks([{ d: box }, { d: small }]).length, 0);
});

test("line: every effect plays once and ends at rest", () => {
  const on = ["part"];
  const effects = [
    { t: "bounce", on },
    { t: "beat", on },
    { t: "wiggle", on, o: [12, 2] },
    { t: "shake", on: "all" },
    { t: "rotate", on },
    { t: "flip", on },
    { t: "orbit", on },
    { t: "draw", on },
    { t: "variable", on, mode: "iterative" },
    { t: "keys", on, y: [-1, 0.5], a: 0.4 },
    { t: "from", on, x: -3, a: 0 },
    { t: "turn", on, at: [30], step: 60 },
    { t: "leaf", on },
    { t: "scan", on: ["part", "other"] },
  ];
  const layers = [
    { key: "other", d: "M4 6L20 6", k: "line", part: "a" },
    { key: "part", d: line, k: "line", part: "b" },
  ];
  for (const effect of effects) {
    const record = toLine(effect, layers);
    assertEndsAtRest(record);
    for (const { variants } of getMoving(record)) {
      assert.ok(!("repeat" in variants.animate.transition), effect.t);
    }
  }
  assert.throws(() => toLine({ t: "spin" }, layers), /effect spin/);
  assert.throws(() => toLine({ t: "beat", on: ["no"] }, layers), /called no/);
});

test("line: what this look never shows is left out", () => {
  const layers = [
    { key: "part", d: line, k: "line", part: "a" },
    { key: "hidden", d: small, k: "solid", part: "b", ghost: true },
  ];
  const still = toLine({ t: "beat", on: ["part", "elsewhere"] }, layers);
  assert.equal(still.children.length, 1);
  const flashing = toLine({ t: "keys", on: ["hidden"], a: 1 }, layers);
  assert.equal(flashing.children.length, 2);
  assertEndsAtRest(flashing);
});

test("a part the author hid for good is left out", () => {
  const source = `
    import { motion, useAnimation } from "motion/react";
    const Icon = forwardRef(({ onMouseEnter, onMouseLeave, ...props }, ref) => {
      const controls = useAnimation();
      return (
        <div onMouseEnter={() => controls.start("animate")} onMouseLeave={() => controls.start("normal")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <motion.circle cx="12" cy="12" r="9" animate={controls} initial="normal"
              variants={{ normal: { opacity: 0, scale: 0.3 }, animate: { scale: [0.3, 1.5] } }} />
            <motion.path d="M4 12h16" animate={controls} initial="normal"
              variants={{ normal: { rotate: 0 }, animate: { rotate: [0, 9, 0] } }} />
          </svg>
        </div>
      );
    });
    export { Icon };
  `;
  const { children } = readMotionIcon(source, "icon.tsx");
  assert.deepEqual(
    children.map(({ tag }) => tag),
    ["path"],
  );
});
