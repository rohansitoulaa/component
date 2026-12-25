import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const { cart, code, delivery, getTotals, nextDay, pots, toCartLine, uses } =
  await import(new URL("../lib/shop.ts", import.meta.url));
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
  "checkout page": "checkout",
  "checkout form": "checkout",
  "shipping address": "checkout",
  "guest checkout": "checkout",
  "order summary": "order-summary",
  "packing slip": "order-summary",
  "gift message": "order-summary",
  "discount code": "order-summary",
  "order confirmation": "order-confirmation",
  "thank you page": "order-confirmation",
  "order status": "order-confirmation",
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
  for (const name of [
    "shop-grid",
    "product-detail",
    "cart-drawer",
    "checkout",
    "order-summary",
    "order-confirmation",
  ]) {
    for (const file of [`${name}.tsx`, "usage.tsx"]) {
      assert.doesNotMatch(read(`${name}/${file}`), /@\/lib\/(shop|photos)/);
    }
  }
});

test("the bag's VAT is £26.67 of £160.00, and delivery and a code change both", () => {
  assert.deepEqual(getTotals(cart), {
    goods: 16000,
    post: 0,
    total: 16000,
    vat: 2667,
  });
  assert.deepEqual(getTotals(cart, { post: nextDay }), {
    goods: 16000,
    post: 950,
    total: 16950,
    vat: 2825,
  });
  assert.equal(getTotals(cart, { off: code.off }).total, 14400);
  assert.equal(getTotals([toCartLine("cup", 1)]).total, 2200 + 550);
});

test("checkout has no field for a card, only the slot for one", () => {
  for (const file of ["checkout.tsx", "demo.tsx", "usage.tsx"]) {
    const source = read(`checkout/${file}`);
    assert.doesNotMatch(source, /cc-(number|csc|exp|name)|cardNumber|cvc/i);
  }
  assert.doesNotMatch(read("checkout/demo.tsx"), /<input|<TextField/);
});

test("browsers can fill in every line of an address", () => {
  const source = read("checkout/checkout.tsx");
  for (const fill of [
    '"name", "name"',
    '"street", "address-line1"',
    '"extra", "address-line2"',
    '"town", "address-level2"',
    '"postcode", "postal-code"',
    'autoComplete="email"',
    'autoComplete="tel"',
    "autoComplete={`${kind} country`}",
  ]) {
    assert.ok(source.includes(fill), fill);
  }
});
