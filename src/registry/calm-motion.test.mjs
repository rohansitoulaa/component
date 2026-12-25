import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { entries, folders } from "./library.mjs";

/** The most a spring may bounce, and how far past its end that takes it. */
const most = 0.3;
const mostOver = 4.6;

/** Rohan asked for this one by name: "it bounces into view instead of just
    appearing". The bounce is what it is for. */
const bouncy = "pop-in";

const sources = folders
  .filter(({ missing }) => missing.length === 0)
  .map(({ name }) => ({
    name,
    source: readFileSync(
      new URL(`../library/${name}/${name}.tsx`, import.meta.url),
      "utf8",
    ),
  }));

test("no default or slider bounces more than 0.3", () => {
  for (const { name, options = {} } of entries) {
    const { bounce, overshoot } = options;
    if (bounce) {
      assert.ok(bounce.max <= most && bounce.default <= most, name);
    }
    if (overshoot && name !== bouncy) {
      assert.ok(
        overshoot.max <= mostOver && overshoot.default <= mostOver,
        name,
      );
    }
  }
  const { damping, stiffness } = entries.find(
    ({ name }) => name === "squish-switch",
  ).options;
  const share = damping.default / (2 * Math.sqrt(stiffness.default));
  assert.ok(1 - share <= most, "squish-switch");
});

test("no spring or curve in the code bounces more than 0.3", () => {
  for (const { name, source } of sources) {
    for (const [, bounce] of source.matchAll(/\bbounce(?: =|:) ([\d.]+)/g)) {
      assert.ok(Number(bounce) <= most, `${name}, bounce ${bounce}`);
    }
    for (const [, stiffness, damping] of source.matchAll(
      /stiffness: (\d+),\s+damping: (\d+)/g,
    )) {
      const bounce = 1 - damping / (2 * Math.sqrt(stiffness));
      assert.ok(bounce <= most + 0.005, `${name}, ${stiffness}/${damping}`);
    }
    for (const [curve, , y] of source.matchAll(
      /cubic-bezier\(([\d.]+), ?(1\.\d+)/g,
    )) {
      assert.ok(Number(y) <= 1.36, `${name}, ${curve}`);
    }
  }
});

test("with reduced motion, what only fades still fades", () => {
  for (const { name, source } of sources) {
    for (const [classes] of source.matchAll(/"[^"\n]*"/g)) {
      const list = classes.slice(1, -1).split(" ");
      const fades = list.some((each) =>
        /^transition-(opacity|colors)$/.test(each),
      );
      assert.ok(
        !(fades && list.includes("motion-reduce:transition-none")),
        `${name}: ${classes.slice(0, 80)}`,
      );
    }
  }
});
