import assert from "node:assert/strict";
import test from "node:test";
import { getBadge } from "./badge.ts";

const days = ["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28"];

test("New shows on the day it was added and the day after", () => {
  const entry = { version: "1.0.0", added: days[0], updated: days[0] };
  const badges = days.map((day) => getBadge(entry, day));
  assert.deepEqual(badges, ["New", "New", null, null]);
});

test("Updated counts from the update", () => {
  const entry = { version: "1.1.0", added: "2026-01-01", updated: days[0] };
  const badges = days.map((day) => getBadge(entry, day));
  assert.deepEqual(badges, ["Updated", "Updated", null, null]);
});

test("a change made while it is New shows as Updated only after that", () => {
  const entry = { version: "1.2.0", added: days[0], updated: days[1] };
  const badges = days.map((day) => getBadge(entry, day));
  assert.deepEqual(badges, ["New", "New", "Updated", null]);
});

test("Updated shows for a change made after the New days", () => {
  const entry = { version: "1.1.0", added: days[0], updated: days[2] };
  const badges = days.slice(2).map((day) => getBadge(entry, day));
  assert.deepEqual(badges, ["Updated", "Updated"]);
});
