import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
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

// The components themselves, as a server would write them.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const file = new URL(`../${specifier.slice(2)}.tsx`, import.meta.url);
      if (existsSync(file)) return { url: file.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(
      readFileSync(fileURLToPath(url), "utf8"),
      {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ESNext,
        },
      },
    );
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
const load = (name) =>
  import(new URL(`../library/${name}/${name}.tsx`, import.meta.url));
const { BookingCard } = await load("booking-card");
const { Checkout } = await load("checkout");
const { ContactSimple } = await load("contact-simple");
const { HeaderMega } = await load("header-mega");
const { OrderSummary } = await load("order-summary");
const { ProductDetail } = await load("product-detail");
const noop = () => {};
const html = (component, props) =>
  renderToStaticMarkup(createElement(component, props));

const forms = {
  "booking-card": [
    BookingCard,
    { title: "Cut", days: [{ date: "2027-01-28", times: ["09:30"] }] },
  ],
  checkout: [
    Checkout,
    {
      items: [{ id: "mug", name: "Mug", price: 2800, quantity: 1 }],
      deliveries: [{ value: "post", label: "Thursday", price: 0 }],
      countries: [{ value: "GB", label: "United Kingdom" }],
      payment: null,
      onPay: noop,
    },
  ],
  "contact-simple": [
    ContactSimple,
    {
      title: "Did it arrive?",
      topics: [
        {
          value: "other",
          label: "Something else",
          submitLabel: "Send it",
          fields: [{ name: "email", label: "Email", type: "email" }],
        },
      ],
      onSend: noop,
    },
  ],
  "order-summary": [OrderSummary, { items: [], total: 0, onCode: noop }],
  "product-detail": [
    ProductDetail,
    {
      title: "Bowl",
      images: [],
      sizes: [{ value: "s", label: "S", price: 1, soldOut: "Gone" }],
      onNotify: noop,
    },
  ],
};
for (const [name, [component, props]] of Object.entries(forms)) {
  test(`before the scripts, ${name} never writes what was typed in the address`, () => {
    const getForm = (more) => {
      const [form] = /<form[\s\S]*<\/form>/.exec(
        html(component, { ...props, ...more }),
      );
      return {
        form: form.slice(0, form.indexOf(">")),
        submit: /<button[^>]*type="submit"[^>]*>/.exec(form)[0],
      };
    };
    const waiting = getForm();
    assert.match(waiting.form, /method="post"/);
    assert.match(waiting.submit, / disabled=""/);
    const posting = getForm({ action: "/post" });
    assert.match(posting.form, /method="post"/);
    assert.match(posting.form, /action="\/post"/);
    assert.doesNotMatch(posting.submit, / disabled=""/);
  });
}

test("the menu's links are in the page before it opens, and without scripts", () => {
  const link = { label: "Mug", href: "/mug", image: createElement("img") };
  const page = html(HeaderMega, {
    logo: "Dunnock",
    menus: [{ label: "Shop", groups: [{ label: "Tea", links: [link] }] }],
    action: "/search",
  });
  const [plain] = /<noscript>[\s\S]*<\/noscript>/.exec(page);
  assert.match(plain, /href="\/mug"/);
  assert.match(plain, /<form[^>]*action="\/search"/);
  assert.match(page.replace(plain, ""), /href="\/mug"/);
  assert.doesNotMatch(page, /<img/, "pictures wait for the menu");
});

test("another product starts over, a new price doesn't", () => {
  const sizes = [{ value: "s", label: "S", price: 100 }];
  const getKey = (props) => ProductDetail({ images: [], sizes, ...props }).key;
  const bowl = getKey({ title: "Bowl" });
  assert.notEqual(getKey({ title: "Jug" }), bowl);
  assert.equal(getKey({ title: createElement("b", null, "Bowl") }), bowl);
  // Another title is the same product when its id says so.
  const five = getKey({ title: "Bowl, 5 left", productId: "bowl" });
  assert.equal(getKey({ title: "Bowl, 4 left", productId: "bowl" }), five);
  assert.notEqual(getKey({ title: "Bowl, 5 left", productId: "jug" }), five);
  const dearer = [{ ...sizes[0], price: 120 }];
  assert.equal(getKey({ title: "Bowl", sizes: dearer }), bowl);
});

test("null is no size, and the bag of the parent decides what still fits", () => {
  const show = (props) =>
    html(ProductDetail, {
      title: "Bowl",
      images: [],
      sizes: [
        { value: "s", label: "S", price: 100 },
        { value: "l", label: "L", price: 200 },
      ],
      defaultSize: "s",
      max: 3,
      onAdd: noop,
      ...props,
    });
  assert.match(show(), / checked=""/);
  assert.doesNotMatch(show({ size: null }), / checked=""/);
  assert.match(show({ inBag: { s: 3 } }), /In the bag, 3/);
  assert.doesNotMatch(show({ inBag: { s: 2 } }), /In the bag/);
});

const getTags = (page, name) =>
  page.match(new RegExp(`<(input|textarea)[^>]* name="${name}"[^>]*>`, "g")) ??
  [];

test("before the scripts, every time says its own day and no day can be picked apart from it", () => {
  const days = [
    { date: "2027-01-28", times: ["09:30"] },
    { date: "2027-01-29", times: [] },
    { date: "2027-01-30", times: ["10:00", "10:45"] },
  ];
  const posting = html(BookingCard, { title: "Cut", days, action: "/post" });
  assert.deepEqual(
    getTags(posting, "when").map((tag) => /value="([^"]*)"/.exec(tag)[1]),
    ["2027-01-28T09:30", "2027-01-30T10:00", "2027-01-30T10:45"],
  );
  assert.equal(getTags(posting, "day").length, 0);
  // With nowhere to post to, nothing can be pressed yet.
  const waiting = html(BookingCard, { title: "Cut", days });
  assert.equal(waiting.match(/<fieldset disabled=""/g).length, 2);
});

test("before the scripts, an empty form isn't sent", () => {
  const asks = (page, name) => {
    const tags = getTags(page, name);
    assert.ok(tags.length > 0, name);
    return tags.every((tag) => / required=""/.test(tag));
  };
  const show = (name, more) => {
    const [component, props] = forms[name];
    const page = html(component, { ...props, action: "/post", ...more });
    assert.doesNotMatch(page, /<form[^>]* novalidate/i, name);
    return page;
  };
  const checkout = show("checkout");
  for (const name of ["email", "name", "street", "town", "postcode"]) {
    assert.ok(asks(checkout, name), name);
  }
  for (const name of ["extra", "phone", "billing-name"]) {
    assert.ok(!asks(checkout, name), name);
  }
  assert.ok(asks(show("order-summary"), "code"));
  assert.ok(asks(show("product-detail"), "email"));

  const topic = (value, ...fields) => ({
    value,
    label: value,
    submitLabel: "Send it",
    fields: fields.map(([name, required]) => ({ name, label: name, required })),
  });
  const one = show("contact-simple", {
    topics: [topic("other", ["message", "Write it"], ["phone"])],
  });
  assert.ok(asks(one, "message"));
  assert.ok(!asks(one, "phone"));
  // Every topic's fields are there, and only the shared one has to be filled in.
  const two = show("contact-simple", {
    topics: [
      topic("broken", ["email", "We answer here"], ["order", "Which one?"]),
      topic("other", ["email", "We answer here"], ["message", "Write it"]),
    ],
  });
  assert.ok(asks(two, "email"));
  assert.ok(!asks(two, "order"));
  assert.ok(!asks(two, "message"));
  assert.doesNotMatch(two, /<noscript>/);
});
