import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const read = (path) =>
  readFileSync(new URL(`../library/${path}`, import.meta.url), "utf8");

const first = {
  "floating header": "header-floating",
  "shrinking header": "header-floating",
  "scroll spy": "header-floating",
  "product hero": "hero-product",
  "app preview": "hero-product",
  "pricing table": "pricing-row",
  "price calculator": "pricing-row",
  "contact strip": "contact-strip",
  "who is on shift": "contact-strip",
  "minimal footer": "footer-simple",
  "one line footer": "footer-simple",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

const still = {
  "pricing card": "pricing-card",
  "number stepper": "number-stepper",
  "theme toggle": "theme-toggle",
  "sticky navigation bar": "header-simple",
  "contact form": "contact-simple",
  "footer with link columns": "footer-columns",
};
for (const [query, name] of Object.entries(still)) {
  test(`"${query}" still finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

test("the plans follow on from each other without a gap", () => {
  const plans = [
    ...read("pricing-row/demo.tsx").matchAll(/from: (\d+),\s+to: (\d+)/g),
  ].map(([, from, to]) => [Number(from), Number(to)]);
  assert.equal(plans.length, 3);
  assert.equal(plans[0][0], 1);
  assert.equal(plans[2][1], 50);
  for (const [index, [from]] of plans.slice(1).entries()) {
    assert.equal(from, plans[index][1] + 1);
  }
});

test("Leftnote costs the same wherever it is shown", () => {
  const prices = [
    ...read("pricing-row/demo.tsx").matchAll(/\bprice: (\d+)/g),
  ].map(([, price]) => `$${price}`);
  assert.deepEqual(prices, ["$19", "$49", "$9"]);
  const header = read("header-floating/demo.tsx");
  for (const price of prices) assert.ok(header.includes(`"${price}"`), price);
});

test("the last line of the shifts says when the next one starts", () => {
  const demo = read("contact-strip/demo.tsx");
  assert.match(
    demo,
    /from: "21:00",\s+to: "06:00",\s+line: "Odile’s on until six/,
  );
  assert.match(
    demo,
    /from: "06:00",\s+to: "14:00",\s+line: "Marcus is on until two/,
  );
  assert.match(demo, /until nine tonight/);
});
