import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const read = (path) =>
  readFileSync(new URL(`../library/${path}`, import.meta.url), "utf8");

const first = {
  "mega menu": "header-mega",
  "shop header with a bag": "header-mega",
  "split screen hero": "hero-split",
  "product photo with a price tag": "hero-split",
  "blog section": "article-list",
  "lead story": "article-list",
  "contact form": "contact-simple",
  "support form": "contact-simple",
  "footer with link columns": "footer-columns",
  sitemap: "footer-columns",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

const still = {
  "article card": "article-card",
  "reading time": "article-card",
  "file upload": "file-upload",
  "search field": "search-field",
  "choice chips": "choice-chips",
  "sticky navigation bar": "header-simple",
  "footer with a giant name": "footer-wordmark",
};
for (const [query, name] of Object.entries(still)) {
  test(`"${query}" still finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

test("a button label in the contact form fits a phone", () => {
  const labels = [
    ...read("contact-simple/demo.tsx").matchAll(/submitLabel: "([^"]+)"/g),
  ].map(([, label]) => label);
  assert.equal(labels.length, 3);
  for (const label of labels) assert.ok(label.length <= 20, label);
});

test("the shop has as many pots as its header says", () => {
  const demo = read("header-mega/demo.tsx");
  assert.match(demo, /Ten pots/);
  assert.match(demo, /All ten pots/);
  const [, pots] = demo.match(/const pots[^=]*= \[([\s\S]*?)\n\];/) ?? [];
  assert.ok(pots, "the list of pots");
  assert.equal([...pots.matchAll(/\bname: "/g)].length, 10);
});

test("a pot costs the same wherever it is shown", () => {
  const price = /label: "Small bowl", price: "(£\d+)"/.exec(
    read("hero-split/demo.tsx"),
  )?.[1];
  assert.ok(price);
  const row = read("header-mega/demo.tsx").match(
    /"Small bowl"[\s\S]{0,200}?(£\d+)/,
  );
  assert.equal(row?.[1], price);
});
