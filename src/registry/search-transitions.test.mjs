import assert from "node:assert/strict";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const first = {
  "zoom through": "zoom-through",
  "the camera dives into something": "zoom-through",
  "the camera dives into something and comes out the other side":
    "zoom-through",
  "liquid transition": "liquid-transition",
  "liquid floods in and turns into the next scene": "liquid-transition",
  "mask transition": "mask-transition",
  "the next scene opens up inside a growing shape": "mask-transition",
  "shape transition": "shape-transition",
  "shapes sweep across and uncover the next scene": "shape-transition",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 5).join(", "));
  });
}

test("Transitions has the four", () => {
  assert.deepEqual(namesIn("Transitions").toSorted(), [
    "liquid-transition",
    "mask-transition",
    "shape-transition",
    "zoom-through",
  ]);
});

test("liquid still finds the liquid buttons", () => {
  const found = find("liquid button");
  assert.ok(found.includes("liquid-carve-button"), found.join(", "));
});
