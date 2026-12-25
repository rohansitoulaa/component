import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const { cart, delivery, pots, toCartLine, uses } = await import(
  new URL("../lib/shop.ts", import.meta.url)
);
const read = (path) =>
  readFileSync(new URL(`../library/${path}`, import.meta.url), "utf8");

const first = {
  "shop grid": "shop-grid",
  "shop page with filters": "shop-grid",
  "product grid": "shop-grid",
  "product page": "product-detail",
  "size guide": "product-detail",
  "cart drawer": "cart-drawer",
  "shopping bag": "cart-drawer",
  "shopping cart": "cart-drawer",
  "mini cart": "cart-drawer",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

test("a product card, a slider and an undo button come before the shop", () => {
  for (const [query, name] of Object.entries({
    "product card": "product-card",
    "price range slider": "slider",
    "undo button": "undo-button",
  })) {
    assert.equal(find(query)[0], name, query);
  }
});

test("prices are whole pence", () => {
  const prices = [
    ...pots.map(({ price }) => price),
    delivery.price,
    delivery.freeFrom,
  ];
  for (const price of prices) assert.ok(Number.isInteger(price), `${price}`);
});

test("the bag of every demo is six pots for £160, with free delivery", () => {
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  assert.equal(total, 16000);
  assert.equal(
    cart.reduce((sum, { quantity }) => sum + quantity, 0),
    6,
  );
  assert.ok(total >= delivery.freeFrom);
});

test("a row of the bag takes its price from the pot", () => {
  assert.equal(toCartLine("mug", 2).price, 2800);
  assert.equal(toCartLine("breakfast-bowl", 1).detail, "14 cm");
  assert.throws(() => toCartLine("teapot", 1));
});

test("soup finds bowls and mugs, and every chip finds something", () => {
  const finds = (use) => pots.filter((pot) => pot.uses.includes(use));
  assert.deepEqual(
    finds("soup").map(({ name }) => name),
    ["Breakfast bowl", "Small bowl", "Mug"],
  );
  for (const { value } of uses) assert.ok(finds(value).length > 0, value);
});

test("the shop's pots cost what the header says", () => {
  const header = read("header-mega/demo.tsx");
  for (const { name, price } of pots) {
    const [, shown] =
      new RegExp(`name: "${name}"[\\s\\S]*?"(£\\d+|Back 14 May)"`).exec(
        header,
      ) ?? [];
    if (shown?.startsWith("£")) assert.equal(shown, `£${price / 100}`, name);
  }
});

test("the shared shop is never installed with a section", () => {
  for (const name of ["shop-grid", "product-detail", "cart-drawer"]) {
    for (const file of [`${name}.tsx`, "usage.tsx"]) {
      assert.doesNotMatch(read(`${name}/${file}`), /@\/lib\/(shop|photos)/);
    }
  }
});
