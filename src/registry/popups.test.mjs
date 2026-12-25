import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { find, namesIn } from "./library.mjs";

const popups = [
  "command-menu",
  "confirm-dialog",
  "dialog",
  "drawer",
  "menu",
  "popover",
  "toast",
  "tooltip",
];
const covering = ["command-menu", "confirm-dialog", "dialog", "drawer"];

const read = (name) =>
  readFileSync(
    new URL(`../library/${name}/${name}.tsx`, import.meta.url),
    "utf8",
  );

test("the popups are in their own category", () => {
  assert.deepEqual(namesIn("Popups").toSorted(), popups);
});

const first = {
  modal: "dialog",
  "modal dialog": "dialog",
  sheet: "drawer",
  "bottom sheet": "drawer",
  "side panel": "drawer",
  "slide over": "drawer",
  "dropdown menu": "menu",
  "context menu": "menu",
  "three dots": "menu",
  popover: "popover",
  hint: "tooltip",
  snackbar: "toast",
  toaster: "toast",
  "notification popup": "toast",
  "undo message": "toast",
  "alert dialog": "confirm-dialog",
  "are you sure": "confirm-dialog",
  "ask before deleting": "confirm-dialog",
  "cmd k": "command-menu",
  "ctrl k": "command-menu",
  "command palette": "command-menu",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

test("a dropdown is a field first, and then a menu", () => {
  assert.deepEqual(find("dropdown").slice(0, 2), ["select", "menu"]);
});

/* A component can't import another one, so these four carry the same code. A
   fix in one of them belongs in all. */
test("the popups that cover the page open and close with the same code", () => {
  const start = "/** Keeps a `<dialog>` and React's state the same";
  const parts = covering.map((name) => {
    const source = read(name);
    assert.ok(source.includes(start), name);
    return source.slice(source.indexOf(start));
  });
  for (const [index, part] of parts.entries()) {
    assert.equal(part, parts[0], covering[index]);
  }
});

test("menu, popover and tooltip find their place with the same code", () => {
  const start = "function place(";
  const [menu, popover, tooltip] = ["menu", "popover", "tooltip"].map((name) =>
    read(name).split(start).at(-1),
  );
  assert.equal(menu, popover);
  assert.equal(menu, tooltip);
});
