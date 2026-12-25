import assert from "node:assert/strict";
import test from "node:test";
import "./testing.mjs";

const { getIcons, getWallText, searchIcons } = await import("./data.ts");
const { createIconSearch } = await import("./search.ts");
const { getShownName, toSearchable, unpackWall } = await import("./wall.ts");

/** What is found, each icon once. It has to hold however many there are. */
const find = (query) => [
  ...new Set(searchIcons()(query).map(({ concept }) => concept)),
];
const searchFor = (icons) => {
  const search = createIconSearch(icons, (icon) => ({
    words: [],
    category: "",
    ...icon,
  }));
  return (query) => search(query).map(({ names }) => names[0]);
};

test("the exact name comes first, then longer names", () => {
  const bells = find("bell");
  assert.equal(bells[0], "bell");
  assert.ok(bells.indexOf("bell-electric") < bells.indexOf("concierge-bell"));
  assert.equal(find("arrow up")[0], "arrow-up");
  assert.equal(find("log in")[0], "log-in");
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
  assert.equal(find("icon for deleting something")[0], "trash");
  assert.equal(find("a truck for delivery")[0], "truck");
  assert.equal(find("something to play a video")[0], "play");
});

test("British and American words find the same", () => {
  assert.equal(find("bin")[0], "trash");
  assert.equal(find("rubbish")[0], "trash");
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
  assert.deepEqual(find("bin").slice(0, 3), [
    "trash",
    "paper-shredder",
    "binary",
  ]);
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
  assert.match(find("error")[0], /-alert$/);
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
  for (const query of ["xqjk", "?!", ""]) {
    assert.deepEqual(suggest(query), [], query);
  }
});

test("nothing asked returns all, nonsense returns nothing", () => {
  assert.equal(searchIcons()(" ").length, getIcons().length);
  assert.deepEqual(find("xqjk"), []);
  assert.deepEqual(find("?!"), []);
});

test("the page and the address give the same order", () => {
  const search = createIconSearch(
    unpackWall(JSON.parse(getWallText())),
    toSearchable,
  );
  for (const query of ["bell", "arrow up", "cloud", "error", "hart"]) {
    assert.equal(search(query)[0].name, find(query)[0], query);
  }
});

test("shows Hugeicons' numbers as the names in the data have them", () => {
  const show = (slug, style) => getShownName({ slug, style });
  assert.equal(show("behance-0-2", "hugeicons-line"), "behance-2");
  assert.equal(show("arrow-down-0-1", "lucide-line"), "arrow-down-0-1");
  const changed = getIcons().filter((icon) => getShownName(icon) !== icon.slug);
  assert.ok(changed.length > 0);
  for (const icon of changed) {
    assert.equal(icon.style, "hugeicons-line");
    const [, number] = /-(\d)$/.exec(getShownName(icon));
    assert.ok(icon.name.endsWith(` ${number}`), icon.id);
    assert.doesNotMatch(icon.name, /0 to 1/);
  }
});

test("a numbered icon is found however its number is written", () => {
  const all = unpackWall(JSON.parse(getWallText()));
  const page = createIconSearch(all, toSearchable);
  for (const query of ["behance 02", "behance-0-2", "behance 2", "behance-2"]) {
    const id = "animateicons-hu-behance-0-2";
    assert.equal(searchIcons()(query)[0].id, id, query);
    assert.ok(
      page(query)[0].versions.some((one) => one.id === id),
      query,
    );
  }
});
