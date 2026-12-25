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

test("everything that draws a bin comes before what only mentions one", () => {
  const search = searchFor([
    { names: ["binary"] },
    { names: ["shredder", "paper-shredder"], words: ["trash", "bin"] },
    { names: ["trash-2", "trash"], words: ["bin"] },
    { names: ["delete", "trash"], words: ["bin"] },
    { names: ["trash", "trash"], words: ["bin"] },
  ]);
  const drawn = ["delete", "trash", "trash-2"];
  assert.deepEqual(search("bin"), [...drawn, "shredder", "binary"]);
  assert.deepEqual(search("trash").slice(0, 3), ["trash", "trash-2", "delete"]);
  assert.deepEqual(find("bin"), ["delete", "shredder", "binary"]);
});

test("everyday words lead to what draws them", () => {
  const search = searchFor(
    ["closed-caption", "x", "triangle-alert", "circle-check", "plus"].map(
      (name) => ({ names: [name] }),
    ),
  );
  for (const [word, name] of [
    ["error", "triangle-alert"],
    ["warning", "triangle-alert"],
    ["success", "circle-check"],
    ["close", "x"],
    ["add", "plus"],
  ]) {
    assert.equal(search(word)[0], name, word);
  }
  assert.equal(find("error")[0], "badge-alert");
  assert.equal(find("done")[0], "check");
  assert.equal(find("place")[0], "map-pin");
  assert.equal(find("profile")[0], "user");
});

test("a misspelt word finds the nearest one", () => {
  for (const [typed, meant] of [
    ["calender", "calendar"],
    ["hart", "heart"],
    ["serach", "search"],
    ["erorr", "error"],
    ["setings icon", "settings"],
  ]) {
    assert.deepEqual(find(typed), find(meant), typed);
    assert.ok(find(typed).length > 0, typed);
  }
});

test("a guess never joins what was really found", () => {
  const search = searchFor([{ names: ["hart"] }, { names: ["heart"] }]);
  assert.deepEqual(search("hart"), ["hart"]);
  // A word that is spelt well isn't bent into another one.
  assert.deepEqual(searchFor([{ names: ["chart"] }])("cart"), []);
});

test("suggests what is near, or nothing", () => {
  const { suggest } = searchIcons();
  assert.equal(suggest("notfication")[0], "notification");
  assert.ok(suggest("hart").includes("heart"));
  assert.ok(suggest("sttings").length <= 6);
  for (const word of suggest("sttings")) assert.ok(find(word).length > 0, word);
  for (const query of ["zzzz", "xqjk", "?!", ""]) {
    assert.deepEqual(suggest(query), [], query);
  }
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
