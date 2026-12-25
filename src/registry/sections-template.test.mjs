import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const read = (path) =>
  readFileSync(new URL(`../library/${path}`, import.meta.url), "utf8");

const first = {
  "how it works section": "steps",
  "timeline section": "steps",
  "what happens next": "steps",
  "price list": "price-list",
  "services and prices": "price-list",
  "service menu": "price-list",
  "about page": "story",
  "company history": "story",
  faq: "questions",
  "frequently asked questions": "questions",
  "collapsible questions": "questions",
  "call bar": "call-bar",
  "sticky call bar": "call-bar",
  "click to call": "call-bar",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 5).join(", "));
  });
}

const still = {
  "pricing card": "pricing-card",
  "pricing table": "pricing-row",
  "contact strip": "contact-strip",
  "contact form": "contact-simple",
  "services section": "feature-grid",
  "meet the team": "team-grid",
  "header with phone number": "header-simple",
};
for (const [query, name] of Object.entries(still)) {
  test(`"${query}" still finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

test("a repair costs the same in the price list as in the grid", () => {
  const list = read("price-list/demo.tsx");
  const grid = read("feature-grid/demo.tsx");
  for (const price of [380, 95, 450]) {
    assert.match(list, new RegExp(`price: ${price},`));
    assert.ok(grid.includes(`$${price}`), `$${price}`);
  }
});

test("the questions open without a script", () => {
  const source = read("questions/questions.tsx");
  assert.match(source, /<details/);
  assert.doesNotMatch(source, /"use client"|onClick|useState/);
});
