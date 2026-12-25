import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import {
  featured,
  getFeatured,
  groupByCategory,
  rowSize,
  toSlug,
} from "./groups.ts";
import { entries, namesIn } from "./library.mjs";

const make = (category, ...names) =>
  names.map((name) => ({ name, title: name, category }));
const rowOf = (items) =>
  getFeatured(groupByCategory(items)[0]).map(({ name }) => name);

test("the picks for the home page exist, once, in their category", () => {
  for (const [category, picks] of Object.entries(featured)) {
    const names = namesIn(category);
    // A category with fewer than a row picks all of it, for the order.
    assert.equal(picks.length, Math.min(rowSize, names.length), category);
    assert.equal(new Set(picks).size, picks.length, category);
    for (const name of picks) assert.ok(names.includes(name), name);
  }
});

test("the row of a category is its picks, in their order", () => {
  for (const category of groupByCategory(entries)) {
    const picks = featured[category.name];
    if (!picks) continue;
    const row = getFeatured(category).map(({ name }) => name);
    assert.deepEqual(row, picks);
  }
});

test("a category without picks shows its first four", () => {
  const row = rowOf(make("Loaders", "e", "d", "c", "b", "a"));
  assert.deepEqual(row, ["a", "b", "c", "d"]);
});

test("a small category shows what it has", () => {
  assert.deepEqual(rowOf(make("Loaders", "dots")), ["dots"]);
});

test("a pick that is gone leaves no gap", () => {
  const row = rowOf(make("Inputs", "slider", "a", "b", "c", "d"));
  assert.deepEqual(row, ["slider", "a", "b", "c"]);
});

test("Icons comes after Cards, and a category nobody listed comes last", () => {
  const items = ["Zebras", "Icons", "Cards", "Inputs", "Buttons"].flatMap(
    (category) => make(category, category),
  );
  assert.deepEqual(
    groupByCategory(items).map(({ name }) => name),
    ["Buttons", "Inputs", "Cards", "Icons", "Zebras"],
  );
});

test("an address is plain words with dashes", () => {
  assert.equal(toSlug("Buttons"), "buttons");
  assert.equal(toSlug("Text & Numbers"), "text-numbers");
});

test("every category has an address nothing else uses", () => {
  const taken = ["../app", "../app/(gallery)", "../../public"].flatMap((path) =>
    readdirSync(new URL(path, import.meta.url)),
  );
  const slugs = groupByCategory(entries).map(({ name }) => toSlug(name));
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) {
    assert.ok(slug, "a category needs letters or numbers in its name");
    assert.ok(!taken.includes(slug), slug);
  }
});
