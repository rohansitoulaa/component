import assert from "node:assert/strict";
import test from "node:test";
import "./testing.mjs";

const { getIcons, getWallText, searchIcons } = await import("./data.ts");
const { createIconSearch } = await import("./search.ts");
const { toSearchable, unpackWall } = await import("./wall.ts");

const find = (query) => searchIcons()(query).map(({ slug }) => slug);
const searchFor = (icons) => {
  const search = createIconSearch(icons, (icon) => ({
    words: [],
    category: "",
    ...icon,
  }));
  return (query) => search(query).map(({ names }) => names[0]);
};

test("the exact name comes first, then longer names", () => {
  assert.deepEqual(find("bell"), ["bell", "bell-electric", "concierge-bell"]);
  assert.equal(find("arrow up")[0], "arrow-up");
  assert.equal(find("log in")[0], "login");
});

test("ranks names, then search words, then the category", () => {
  const search = searchFor([
    { names: ["umbrella"], category: "Rain" },
    { names: ["cloud"], words: ["rain"] },
    { names: ["heavy-rain"] },
    { names: ["rain-drop"] },
    { names: ["rain-cloud"] },
    { names: ["rain"] },
    { names: ["sun"] },
  ]);
  assert.deepEqual(search("rain"), [
    "rain",
    "rain-cloud",
    "rain-drop",
    "heavy-rain",
    "cloud",
    "umbrella",
  ]);
});

test("the last word may be half typed", () => {
  assert.equal(find("bel")[0], "bell");
  assert.equal(find("sett")[0], "settings");
});

test("plain sentences work", () => {
  assert.equal(find("icon for deleting a file")[0], "delete");
  assert.equal(find("a truck for delivery")[0], "truck");
  assert.equal(find("something to play a video")[0], "play");
});

test("British and American words find the same", () => {
  assert.equal(find("bin")[0], "delete");
  assert.equal(find("rubbish")[0], "delete");
  assert.equal(find("spanner")[0], "wrench");
  assert.deepEqual(find("centre"), find("center"));
  assert.ok(find("centre").includes("align-center"));
  const search = searchFor([{ names: ["gray-tire"] }, { names: ["sun"] }]);
  assert.deepEqual(search("grey"), ["gray-tire"]);
  assert.deepEqual(search("tyre"), ["gray-tire"]);
});

test("nothing asked returns all, nonsense returns nothing", () => {
  assert.equal(find(" ").length, getIcons().length);
  assert.deepEqual(find("zzzz"), []);
  assert.deepEqual(find("?!"), []);
});

test("the page and the address give the same order", () => {
  const search = createIconSearch(
    unpackWall(JSON.parse(getWallText())),
    toSearchable,
  );
  for (const query of ["bell", "arrow up", "cloud", "folder"]) {
    const names = search(query).flatMap(({ versions }) =>
      versions.map(({ slug }) => slug),
    );
    assert.deepEqual(names.slice(0, 5), find(query).slice(0, 5), query);
  }
});
