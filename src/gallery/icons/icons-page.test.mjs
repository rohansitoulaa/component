import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import "../../icons/testing.mjs";

const { readAddress, toHref } = await import("./address.ts");
const { createBatches } = await import("./batches.ts");
const { cutNames } = await import("./names.ts");
const { fitCode, getHeight, getRange, move } = await import("./rows.ts");
const {
  createCollection,
  filterVersions,
  getLabels,
  getStyles,
  toWaitingView,
  trimView,
} = await import("./view.ts");

const read = (search) => readAddress(new URLSearchParams(search));

test("reads the address, without spaces around values", () => {
  assert.deepEqual(read("q= bell &category=weather&icon=a-bell"), {
    query: "bell",
    category: "weather",
    library: "",
    style: "",
    icon: "a-bell",
  });
  assert.equal(read(`q=${"x".repeat(500)}`).query.length, 200);
});

test("writes changes, leaves out empty values and keeps the rest", () => {
  assert.equal(toHref("", {}), "/icons/collection");
  assert.equal(
    toHref("?q=bell&ref=mail", { category: "weather" }),
    "/icons/collection?q=bell&ref=mail&category=weather",
  );
  assert.equal(
    toHref("?q=bell&category=weather&style=", { category: "" }),
    "/icons/collection?q=bell",
  );
  const { search } = new URL(toHref("", { query: "r&b #1" }), "http://a");
  assert.equal(read(search).query, "r&b #1");
});

const libraries = [
  {
    id: "one",
    name: "One",
    url: "",
    styles: [{ id: "line", name: "Line", licence: "MIT" }],
  },
  {
    id: "two",
    name: "Two",
    url: "",
    styles: [
      { id: "line", name: "Line", licence: "MIT" },
      { id: "solid", name: "Solid", licence: "MIT" },
    ],
  },
];
const icon = (name, category, sources, words = []) => ({
  name,
  category,
  words,
  versions: sources.map((source) => {
    const [library, style] = source.split(" ");
    return { id: `${library}-${style}-${name}`, slug: name, library, style };
  }),
});
const collection = createCollection(
  [
    icon("bell", "Communication", ["one line", "two solid"], ["alarm"]),
    icon("cart", "Shops & Money", ["two line"], ["buy"]),
    icon("coin", "Shops & Money", ["two solid"], ["buy", "alarm"]),
    icon("sun", "Weather", ["one line", "two line", "two solid"]),
  ],
  libraries,
);
const view = (search) => collection.getView(collection.settle(read(search)));
const names = ({ sections }) =>
  sections.map(({ icons }) => icons.map(({ name }) => name).join(" "));
const counts = ({ categories }) => categories.map(({ count }) => count);

test("lists every category by name, and one alone when it is chosen", () => {
  assert.deepEqual(names(view("")), ["bell", "cart coin", "sun"]);
  assert.deepEqual(counts(view("")), [1, 2, 1]);
  assert.deepEqual(names(view("category=shops-money")), ["cart coin"]);
  assert.deepEqual(counts(view("category=shops-money")), [1, 2, 1]);
});

test("a filter keeps only the versions that pass, and counts icons", () => {
  const two = view("library=two");
  assert.deepEqual(names(two), ["bell", "cart coin", "sun"]);
  assert.deepEqual(two.sections[0].icons[0].versions, [
    { id: "two-solid-bell", slug: "bell", library: "two", style: "solid" },
  ]);
  assert.equal(two.sections[2].icons[0].versions.length, 2);
  assert.deepEqual(counts(view("library=two&style=line")), [0, 1, 1]);
});

test("what doesn't exist or leaves nothing counts as all", () => {
  const settle = (search) => collection.settle(read(search));
  assert.deepEqual(settle("category=x&library=y&style=z"), read(""));
  assert.equal(settle("library=one&style=solid").style, "");
  assert.equal(settle("library=one&category=shops-money").category, "");
  assert.equal(settle("library=two&category=shops-money").library, "two");
});

test("offers the styles of the chosen library, each once", () => {
  const ids = (library) => getStyles(libraries, library).map(({ id }) => id);
  assert.deepEqual(ids(""), ["line", "solid"]);
  assert.deepEqual(ids("one"), ["line"]);
});

test("a search has one list, with counts for each category", () => {
  const found = view("q=alarm");
  assert.deepEqual(names(found), ["bell coin"]);
  assert.deepEqual(counts(found), [1, 1, 0]);
  assert.deepEqual(names(view("q=alarm&category=shops-money")), ["coin"]);
});

test("says why nothing was found", () => {
  assert.equal(view("q=sun&category=communication").empty, "category");
  assert.equal(view("q=cart&library=one").empty, "filters");
  assert.equal(view("q=zzz&library=one").empty, "everywhere");
  assert.equal(view("q=sun").empty, undefined);
});

test("the page brings the first icons and every count", () => {
  const sent = trimView(view(""), 2);
  assert.deepEqual(names(sent), ["bell", "cart coin", ""]);
  assert.deepEqual(
    sent.sections.map(({ count }) => count),
    [1, 2, 1],
  );
  const waiting = toWaitingView(sent, "weather");
  assert.deepEqual(waiting.sections, [
    { category: { id: "weather", name: "Weather" }, count: 1, icons: [] },
  ]);
  const search = toWaitingView(trimView(view("q=alarm"), 1), "shops-money");
  assert.deepEqual(search.sections, [{ count: 1, icons: [] }]);
});

test("a section is as high as its rows", () => {
  assert.equal(getHeight(8, 8), 104);
  assert.equal(getHeight(9, 8), 216);
  assert.equal(getHeight(0, 8), 0);
});

test("draws only the rows within 600px of the screen", () => {
  assert.deepEqual(getRange(200, 1000, 8, 900), [0, 12]);
  assert.deepEqual(getRange(-5000, 1000, 8, 900), [39, 59]);
  assert.deepEqual(getRange(5000, 1000, 8, 900), [0, 0]);
  assert.deepEqual(getRange(-90_000, 1000, 8, 900), [125, 125]);
});

/* Two sections in four columns:
     0 1 2 3      6 7 8 9
     4 5          10 */
const go = (index, key, options) => move([6, 5], 4, index, key, options);

test("left and right go on across rows and sections", () => {
  assert.equal(go(3, "ArrowRight"), 4);
  assert.equal(go(5, "ArrowRight"), 6);
  assert.equal(go(6, "ArrowLeft"), 5);
  assert.equal(go(0, "ArrowLeft"), 0);
  assert.equal(go(10, "ArrowRight"), 10);
});

test("up and down take the nearest icon, across sections too", () => {
  assert.equal(go(1, "ArrowDown"), 5);
  assert.equal(go(3, "ArrowDown"), 5);
  assert.equal(go(5, "ArrowDown"), 7);
  assert.equal(go(9, "ArrowUp"), 5);
  assert.equal(go(2, "ArrowUp"), 2);
  assert.equal(go(10, "ArrowDown"), 10);
  assert.equal(move([2, 0, 2], 4, 1, "ArrowDown"), 3);
});

test("the other keys reach the ends and go by the screen", () => {
  assert.equal(go(2, "Home"), 0);
  assert.equal(go(4, "End"), 5);
  assert.equal(go(8, "Home", { ctrl: true }), 0);
  assert.equal(go(2, "End", { ctrl: true }), 10);
  assert.equal(go(0, "PageDown", { pageRows: 2 }), 6);
  assert.equal(go(10, "PageUp", { pageRows: 9 }), 0);
  assert.equal(go(0, "Enter"), undefined);
  assert.equal(move([], 4, 0, "ArrowDown"), undefined);
});

test("asks for what is shown together, and not for what has gone", async () => {
  const asked = [];
  const batches = createBatches(
    async (ids) => {
      asked.push([...ids]);
      return Object.fromEntries(ids.map((id) => [id, id.toUpperCase()]));
    },
    2,
    5,
  );
  const leave = batches.subscribe("gone", () => undefined);
  leave();
  for (const id of ["a", "b", "c"]) batches.subscribe(id, () => undefined);
  await wait(30);
  assert.deepEqual(asked, [["a", "b"], ["c"]]);
  assert.deepEqual(batches.get("c"), { value: "C" });
  assert.equal(batches.get("gone"), undefined);
});

test("stops a request that nobody waits for, and asks again later", async () => {
  const signals = [];
  const batches = createBatches(
    (_, signal) => {
      signals.push(signal);
      return new Promise((_, reject) =>
        signal.addEventListener("abort", () => reject(signal.reason)),
      );
    },
    10,
    5,
  );
  const leave = batches.subscribe("a", () => undefined);
  await wait(20);
  leave();
  await wait(20);
  assert.equal(signals[0].aborted, true);
  assert.equal(batches.get("a"), undefined);
  batches.subscribe("a", () => undefined);
  await wait(20);
  assert.equal(signals.length, 2);
});

test("a failed drawing can be asked for again", async () => {
  let works = false;
  const batches = createBatches(
    async () => {
      if (!works) throw new Error("offline");
      return { a: 1 };
    },
    10,
    5,
  );
  batches.subscribe("a", () => undefined);
  await wait(20);
  assert.equal(batches.get("a"), "failed");
  works = true;
  batches.retry();
  await wait(20);
  assert.deepEqual(batches.get("a"), { value: 1 });
});

test("suggests near words, or common icons that exist", () => {
  const view = (search) => collection.getView(collection.settle(read(search)));
  assert.deepEqual(view("q=zzzzzz").suggestions, ["bell"]);
  assert.equal(view("q=sun&category=communication").suggestions, undefined);
});

test("two icons with the same slug go by their own names", () => {
  const same = ["trash", "backspace"].map((name) => ({
    ...icon("delete", "Interface", ["one line"]),
    name,
  }));
  const bell = icon("bell", "Interface", ["one line"]);
  assert.deepEqual(getLabels([...same, bell]), ["trash", "backspace", "bell"]);
});

test("no two of the real tiles in a list say the same", async () => {
  const { getIcons, getWallText } = await import("../../icons/data.ts");
  const { unpackWall } = await import("../../icons/wall.ts");
  const all = unpackWall(JSON.parse(getWallText()));
  const sources = new Set(
    getIcons().flatMap(({ library, style }) => [
      `${library} `,
      ` ${style}`,
      `${library} ${style}`,
    ]),
  );
  for (const source of [" ", ...sources]) {
    const [library, style] = source.split(" ");
    const labels = getLabels(filterVersions(all, { library, style }));
    for (const width of [68, 71, 75, 82, 88, 94]) {
      const shown = new Set(cutNames(labels, width));
      assert.equal(shown.size, labels.length, `${source} at ${width}px`);
    }
  }
});

test("cuts long names in the middle and keeps the last word", () => {
  const [short, whole, down, up] = cutNames(
    [
      "bell",
      "arrow-big-down",
      "chart-no-axes-column-decreasing",
      "chart-no-axes-column-increasing",
    ],
    72,
  );
  assert.equal(short, "bell");
  assert.equal(whole, "arrow-\nbig-down");
  assert.match(down, /^chart.*…\ndecreasing$/);
  assert.match(up, /^chart.*…\nincreasing$/);
});

test("never cuts two names to the same text", () => {
  const names = ["question", "heart", "warning", "dashed"].flatMap((middle) =>
    ["circle", "square"].map((shape) => `message-${shape}-${middle}-check`),
  );
  for (const width of [68, 72, 94]) {
    const shown = cutNames(names, width);
    assert.equal(new Set(shown).size, names.length);
    for (const text of shown) assert.match(text, /check$/);
  }
  // Two that are the same can't be told apart, and that must end.
  const twice = cutNames([names[0], names[0]], 68);
  assert.equal(twice[0], twice[1]);
});

test("makes room for the picked tile, or keeps the tray off the header", () => {
  const phone = { screen: 667, header: 64, covered: 120, bottom: 16 };
  const fits = fitCode({ ...phone, rest: 211 });
  assert.deepEqual(fits, { height: 208, isCrowded: false });
  const low = { ...phone, screen: 390, covered: 64 };
  const { height, isCrowded } = fitCode({ ...low, rest: 211 });
  assert.equal(isCrowded, true);
  assert.ok(64 + 8 + height + 211 + 16 <= 390);
});
