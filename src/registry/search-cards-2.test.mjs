import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { entries, find } from "./library.mjs";

const first = {
  "hotel room": "stay-card",
  "holiday home": "stay-card",
  "vacation rental": "stay-card",
  "price per night": "stay-card",
  "house for sale": "property-card",
  "real estate listing": "property-card",
  "apartment for rent": "property-card",
  "event ticket": "event-card",
  "concert card": "event-card",
  "a ticket stub that tears off": "event-card",
  "restaurant menu": "menu-item-card",
  "food card": "menu-item-card",
  "dish with extras": "menu-item-card",
  "book an appointment": "booking-card",
  "pick a time slot": "booking-card",
  "table reservation": "booking-card",
  "before and after": "before-after-card",
  "compare two photos": "before-after-card",
  "renovation results": "before-after-card",
  "team member": "team-card",
  "staff page": "team-card",
  "contact person": "team-card",
  "podcast episode": "player-card",
  "music player": "player-card",
  "now playing": "player-card",
  "order tracking": "progress-card",
  "course progress": "progress-card",
  "project milestones": "progress-card",
  "message inbox": "notification-card",
  "swipe away messages": "notification-card",
  "stack of notifications": "notification-card",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

const cards = [...new Set(Object.values(first))];
const read = (name, file) =>
  readFileSync(new URL(`../library/${name}/${file}`, import.meta.url), "utf8");

test("each has two to five options", () => {
  for (const name of cards) {
    const { options } = entries.find((entry) => entry.name === name);
    const count = Object.keys(options).length;
    assert.ok(count >= 2 && count <= 5, `${name} has ${count}`);
  }
});

test("photos come from the free part of Unsplash and are credited", () => {
  const credits = readFileSync(
    new URL("../../docs/photos-cards.md", import.meta.url),
    "utf8",
  );
  for (const name of cards) {
    const demo = read(name, "demo.tsx");
    assert.doesNotMatch(demo, /plus\.unsplash/, name);
    for (const [photo] of demo.matchAll(/photo-\d+-[0-9a-f]+/g)) {
      assert.ok(credits.includes(photo), `${name}: ${photo}`);
    }
  }
});

test("a photo that fails to load is replaced in every card with one", () => {
  for (const name of cards) {
    const source = read(name, `${name}.tsx`);
    if (/\[&_img\]/.test(source)) assert.match(source, /onErrorCapture/, name);
  }
});
