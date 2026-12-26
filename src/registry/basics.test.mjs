import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const basics = {
  Navigation: ["accordion", "breadcrumbs", "pagination", "tabs"],
  Data: [
    "avatar",
    "badge",
    "bar-chart",
    "line-chart",
    "side-by-side",
    "sortable-list",
    "table",
  ],
  Status: ["alert", "empty-state", "loader", "progress-bar", "skeleton"],
};

const read = (name) =>
  readFileSync(
    new URL(`../library/${name}/${name}.tsx`, import.meta.url),
    "utf8",
  );

for (const [category, names] of Object.entries(basics)) {
  test(`${category} holds its components`, () => {
    assert.deepEqual(namesIn(category).toSorted(), names);
  });
}

const first = {
  tabs: "tabs",
  tab: "tabs",
  "tab bar": "tabs",
  "underline tabs": "tabs",
  accordion: "accordion",
  collapsible: "accordion",
  "expand and collapse": "accordion",
  "show more": "accordion",
  pagination: "pagination",
  "page numbers": "pagination",
  "next and previous page": "pagination",
  breadcrumb: "breadcrumbs",
  "breadcrumb trail": "breadcrumbs",
  "you are here": "breadcrumbs",
  table: "table",
  "data table": "table",
  "data grid": "table",
  "sortable table": "table",
  "sort by column": "table",
  avatar: "avatar",
  "user avatar": "avatar",
  "profile picture": "avatar",
  initials: "avatar",
  "avatar group": "avatar",
  badge: "badge",
  "status pill": "badge",
  "status badge": "badge",
  "order status label": "badge",
  skeleton: "skeleton",
  "skeleton loader": "skeleton",
  "loading placeholder": "skeleton",
  loading: "loader",
  spinner: "loader",
  "loading spinner": "loader",
  "loading dots": "loader",
  "progress bar": "progress-bar",
  percentage: "progress-bar",
  alert: "alert",
  "alert box": "alert",
  "warning banner": "alert",
  callout: "alert",
  "empty state": "empty-state",
  "no results": "empty-state",
  "no data": "empty-state",
  "nothing here yet": "empty-state",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

test("navigation finds the headers of a site and the parts of a dashboard", () => {
  const found = find("navigation");
  assert.ok(found.includes("header-simple"), found.join(", "));
  for (const name of basics.Navigation) assert.ok(found.includes(name), name);
});

test("they ship no italics, square corners, capitals or fixed colours", () => {
  for (const name of Object.values(basics).flat()) {
    const source = read(name);
    assert.doesNotMatch(source, /(?<!not-)\bitalic\b|rounded-none/, name);
    assert.doesNotMatch(source, /\buppercase\b|#[0-9a-f]{6}\b/i, name);
  }
});

/* A component can't import another one, so these two carry the same line. */
test("the amber of a warning is the same in an alert and a badge", () => {
  const [alert, badge] = ["alert", "badge"].map(
    (name) => /warning:\s+"(\[--tone[^"]+)"/.exec(read(name))?.[1],
  );
  assert.ok(alert);
  assert.equal(alert, badge);
});
