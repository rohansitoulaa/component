import assert from "node:assert/strict";
import test from "node:test";
import { folders } from "./library.mjs";

test("every folder in src/library has its four files", () => {
  const unfinished = folders
    .filter(({ missing }) => missing.length > 0)
    .map(({ name, missing }) => `${name}: ${missing.join(", ")}`);
  assert.deepEqual(unfinished, [], `Missing in ${unfinished.join("; ")}`);
});
