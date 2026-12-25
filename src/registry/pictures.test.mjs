import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { entries, namesIn } from "./library.mjs";

const { getLiveNames } = await import("./define.ts");
const { pictures } = await import("./pictures.ts");

test("a section's tile is a picture and every other one is live", () => {
  const live = getLiveNames(entries);
  assert.ok(live.includes("button"));
  for (const name of namesIn("Sections")) assert.ok(!live.includes(name), name);
});

test("every listed picture is there", () => {
  for (const { light, dark } of Object.values(pictures)) {
    for (const file of [light, dark]) {
      const place = new URL(`../../public/previews/${file}`, import.meta.url);
      assert.ok(existsSync(place), file);
    }
  }
});
