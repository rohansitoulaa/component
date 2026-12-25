import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { groupByCategory } from "./groups.ts";
import { entries, find } from "./library.mjs";

const sections = entries.filter(({ category }) => category === "Sections");
const read = (name, file) =>
  readFileSync(new URL(`../library/${name}/${file}`, import.meta.url), "utf8");

test("Sections comes after Cards, in the order of a page", () => {
  const make = (category, subCategory) => ({
    name: `${category}-${subCategory}`,
    title: "x",
    category,
    subCategory,
  });
  const parts = ["Header", "Hero", "Cards", "Contact", "Footer", "Ecommerce"];
  const items = [
    make("Icons"),
    ...parts.toReversed().map((part) => make("Sections", part)),
    make("Cards"),
  ];
  const categories = groupByCategory(items);
  assert.deepEqual(
    categories.map(({ name }) => name),
    ["Cards", "Sections", "Icons"],
  );
  assert.deepEqual(
    categories[1].groups.map(({ name }) => name),
    parts,
  );
});

test("a section is shown on a page of its own, and nothing else is", () => {
  for (const { name, category, preview, height } of entries) {
    assert.equal(preview, category === "Sections" ? "page" : undefined, name);
    if (height) assert.ok(preview, name);
  }
});

test("a section has a sub-category and two to five options", () => {
  for (const { name, subCategory, options } of sections) {
    assert.ok(subCategory, name);
    const count = Object.keys(options ?? {}).length;
    assert.ok(count >= 2 && count <= 5, `${name} has ${count}`);
  }
});

test("a demo with hooks can't break the server", () => {
  for (const { name } of sections) {
    assert.match(read(name, "demo.tsx"), /^"use client";/, name);
  }
});

test("copy has no em dashes and nothing is italic", () => {
  for (const { name } of sections) {
    for (const file of [`${name}.tsx`, "demo.tsx", "usage.tsx", "meta.ts"]) {
      assert.doesNotMatch(
        read(name, file),
        /—|(?<!not-)\bitalic\b/,
        `${name}/${file}`,
      );
    }
  }
});

test("photos are the ones listed in docs/photos.md", () => {
  const credits = readFileSync(
    new URL("../../docs/photos.md", import.meta.url),
    "utf8",
  );
  const ids = readFileSync(
    new URL("../lib/photos.ts", import.meta.url),
    "utf8",
  );
  for (const [, name, id] of ids.matchAll(/"?([\w-]+)"?: "(\d+-[0-9a-f]+)"/g)) {
    const row = credits
      .split("\n")
      .find((line) => line.includes(`\`${name}\``));
    assert.ok(row?.includes(`photo-${id}`), name);
  }
});

const first = {
  "header with phone number": "header-simple",
  "sticky navigation bar": "header-simple",
  "big headline hero": "hero-headline",
  "services section": "feature-grid",
  "footer with a giant name": "footer-wordmark",
  "hotel hero with photo": "hero-photo",
  "background video hero": "hero-photo",
  "meet the team": "team-grid",
  "bento grid": "bento-grid",
  "tide times": "bento-grid",
  "newsletter footer": "footer-newsletter",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}
