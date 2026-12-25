import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

// The site's own imports: "@/" and no file extension.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const file = new URL(`../${specifier.slice(2)}.ts`, import.meta.url);
      return next(file.href, context);
    }
    return next(specifier, context);
  },
});

const { search } = await import("./search.ts");
const library = new URL("../library/", import.meta.url);
const entries = await Promise.all(
  readdirSync(library)
    .filter((name) => existsSync(new URL(`${name}/meta.ts`, library)))
    .map(async (name) => {
      const { default: meta } = await import(
        new URL(`${name}/meta.ts`, library)
      );
      return { name, ...meta };
    }),
);
const cards = entries.filter(({ category }) => category === "Cards");
const find = (query) => search(entries, query).map(({ name }) => name);

const first = {
  "plain card": "card",
  "basic container": "card",
  "tilt card": "tilt-card",
  spotlight: "spotlight-card",
  "card that turns over": "flip-card",
  flashcard: "flip-card",
  "pricing card": "pricing-card",
  "subscription tiers": "pricing-card",
  "monthly or yearly plans": "pricing-card",
  "user profile": "profile-card",
  "follow someone": "profile-card",
  "dashboard metrics": "stat-card",
  sparkline: "stat-card",
  "shop product": "product-card",
  "add to cart": "product-card",
  testimonials: "testimonials",
  testimonial: "testimonial-card",
  "customer review with stars": "testimonial-card",
  "blog post": "article-card",
  "deck of cards": "card-stack",
  "swipe through a pile": "card-stack",
  "expanding panels": "accordion-cards",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

test("an exact title finds its own component first", () => {
  for (const { name, title } of entries) {
    assert.equal(find(title)[0], name, title);
  }
});

test("parallax finds the effect first, then the card that has it", () => {
  assert.deepEqual(find("parallax").slice(0, 2), ["parallax", "tilt-card"]);
});

test("the cards are all there, without a sub-category", () => {
  assert.deepEqual(cards.map(({ name }) => name).toSorted(), [
    "accordion-cards",
    "article-card",
    "before-after-card",
    "booking-card",
    "card",
    "card-stack",
    "event-card",
    "flip-card",
    "menu-item-card",
    "notification-card",
    "player-card",
    "pricing-card",
    "product-card",
    "profile-card",
    "progress-card",
    "property-card",
    "spotlight-card",
    "stat-card",
    "stay-card",
    "team-card",
    "testimonial-card",
    "tilt-card",
  ]);
  for (const { name, subCategory } of cards) {
    assert.equal(subCategory, undefined, name);
  }
});

test("card lists every card", () => {
  const found = find("card");
  for (const { name } of cards) assert.ok(found.includes(name), name);
});

test("cards ship no italics, square buttons or fixed colours", () => {
  for (const { name } of cards) {
    const source = readFileSync(
      new URL(`${name}/${name}.tsx`, library),
      "utf8",
    );
    assert.doesNotMatch(source, /(?<!not-)\bitalic\b|rounded-none/, name);
    assert.doesNotMatch(source, /\buppercase\b|#[0-9a-f]{6}\b/i, name);
  }
});
