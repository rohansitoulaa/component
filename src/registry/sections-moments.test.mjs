import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find } from "./library.mjs";

const read = (path) =>
  readFileSync(new URL(`../library/${path}`, import.meta.url), "utf8");

const first = {
  "fullscreen menu": "header-fullscreen",
  "overlay menu": "header-fullscreen",
  "sunrise hero": "hero-motion",
  "night and day": "hero-motion",
  "testimonials section": "testimonials",
  "customer stories": "testimonials",
  "map contact": "contact-map",
  "service area": "contact-map",
  "hotel booking": "contact-booking",
  "date range": "contact-booking",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

const still = {
  "booking card": "booking-card",
  "mask transition": "mask-transition",
  "testimonial card": "testimonial-card",
  "contact form": "contact-simple",
  "sticky navigation bar": "header-simple",
};
for (const [query, name] of Object.entries(still)) {
  test(`"${query}" still finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}

test("low water on Friday 11 June is the same on the whole Tidewaiter page", () => {
  assert.match(read("header-fullscreen/demo.tsx"), /Low water today, 16:17/);
  assert.match(read("contact-booking/demo.tsx"), /"2027-06-11"/);
  assert.match(read("contact-booking/demo.tsx"), /16 \* 60 \+ 17/);
  assert.match(read("bento-grid/demo.tsx"), /16:17/);
});

test("every road starts at the yard and ends in its town", () => {
  const demo = read("contact-map/demo.tsx");
  const [, x, y] = demo.match(/label: "The yard", x: ([\d.]+), y: ([\d.]+)/);
  assert.ok(Math.abs(x * 4 - 150) < 1 && Math.abs(y * 3 - 190) < 1);
  const places = [
    ...demo.matchAll(
      /x: (\d+),\s+y: (\d+),\s+road: "M150 190 .*?(\d+) (\d+)"/g,
    ),
  ];
  assert.equal(places.length, 4);
  for (const [, left, top, endX, endY] of places) {
    assert.ok(Math.abs(left * 4 - endX) <= 2, `${left}% is not ${endX}`);
    assert.ok(Math.abs(top * 3 - endY) <= 2, `${top}% is not ${endY}`);
  }
});
