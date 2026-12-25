import assert from "node:assert/strict";
import test from "node:test";
import { find } from "./library.mjs";

test("an icon that changes and stays is found by its two states", () => {
  for (const query of [
    "play pause icon",
    "hamburger to x",
    "menu to close icon",
    "heart icon",
  ]) {
    assert.equal(find(query)[0], "state-icon", query);
  }
});

test("an icon that plays and returns is still Animated Icon", () => {
  for (const query of ["animated icon", "trash icon", "gear icon"]) {
    assert.equal(find(query)[0], "animated-icon", query);
  }
});
