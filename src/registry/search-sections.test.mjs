import assert from "node:assert/strict";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const sections = new Set(namesIn("Sections"));

for (const query of [
  "contact form",
  "footer",
  "footers",
  "foot",
  "navbar",
  "navigation",
  "header",
  "shop header",
  "hero",
  "contact",
  "contact page",
  "section",
  "bento grid",
  "article list",
]) {
  test(`"${query}" finds a section first`, () => {
    assert.ok(sections.has(find(query)[0]), find(query).join(", "));
  });
}

for (const query of [
  "dropdown",
  "dropdown menu",
  "to-do list",
  "form",
  "email",
  "upload a photo",
  "search",
  "price",
  "photo",
  "heading",
  "reading time",
]) {
  test(`"${query}" finds single components before any section`, () => {
    const found = find(query);
    const firstSection = found.findIndex((name) => sections.has(name));
    const lastSingle = found.findLastIndex((name) => !sections.has(name));
    assert.ok(lastSingle >= 0, "no single component");
    if (firstSection >= 0) {
      assert.ok(firstSection > lastSingle, found.join(", "));
    }
  });
}

test("a query that names another category leaves sections out", () => {
  for (const query of ["a menu button", "upload button", "search input"]) {
    const found = find(query);
    assert.ok(!found.some((name) => sections.has(name)), query);
  }
});
