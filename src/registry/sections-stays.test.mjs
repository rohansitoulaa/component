import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const page = {};
new Function(
  "require",
  "page",
  bundle(`
    import { createElement } from "react";
    import { renderToString } from "react-dom/server";
    import { RoadList, RoadStrip } from "@/library/road-list/road-list";
    import { SideBySide } from "@/library/side-by-side/side-by-side";
    import { StayCost } from "@/library/stay-cost/stay-cost";
    import { StaySearch } from "@/library/stay-search/stay-search";
    const all = { RoadList, RoadStrip, SideBySide, StayCost, StaySearch };
    page.render = (name, props) => renderToString(createElement(all[name], props));
  `),
)(createRequire(import.meta.url), page);
const { render } = page;

const count = (html, text) => html.split(text).length - 1;
/** What somebody reads, without the marks React puts between two texts. */
const read = (html) =>
  html.replaceAll("<!-- -->", "").replaceAll(/<[^>]+>/g, "|");
const inOrder = (html, words) => {
  const places = words.map((word) => html.indexOf(word));
  assert.ok(!places.includes(-1), `${words} are all there`);
  assert.deepEqual(
    places,
    places.toSorted((a, b) => a - b),
  );
};

const line = "w-1 -translate-x-1/2";

test("the list is in the order of the road, with what lies between", () => {
  const html = render("RoadList", {
    title: "Three",
    items: [
      { id: "c", at: 21, name: "Tooth" },
      { id: "a", at: 6, name: "Smithy" },
      { id: "b", at: 6, name: "Shed" },
    ],
    between: [
      { at: 19, text: "River" },
      { at: 0, text: "Station" },
    ],
  });
  inOrder(html, ["Station", "Smithy", "Shed", "River", "Tooth"]);
  assert.match(read(html), /21 minutes up/);
  assert.equal(count(html, line), 5);
});

test("one house is a stop without a line, and sixty have a piece each", () => {
  const make = (length) =>
    render("RoadList", {
      title: "Houses",
      items: Array.from({ length }, (_, at) => ({
        id: `${at}`,
        at,
        name: `House ${at}`,
      })),
    });
  assert.equal(count(make(1), line), 0);
  assert.match(read(make(2)), /1 minute up/);
  assert.equal(count(make(60), line), 60);
});

test("without a number on every house there is no line and the order stays", () => {
  const html = render("RoadList", {
    title: "Cheapest first",
    items: [
      { id: "b", at: 21, name: "Tooth" },
      { id: "a", name: "Smithy" },
    ],
    between: [{ at: 3, text: "River" }],
  });
  assert.equal(count(html, line), 0);
  inOrder(html, ["Tooth", "Smithy"]);
  assert.doesNotMatch(html, /River/);
});

test("the pictures of a road can be wider on a wide screen, also while it loads", () => {
  const items = [
    { id: "a", at: 1, name: "A" },
    { id: "b", at: 2, name: "B" },
  ];
  const make = (props) =>
    render("RoadList", { title: "Road", items, ...props });
  assert.doesNotMatch(make(), /xl:grid-cols/);
  for (const loading of [false, true])
    assert.match(make({ imageSize: "large", loading }), /xl:grid-cols/);
  assert.doesNotMatch(
    make({ imageSize: "large", size: "small" }),
    /xl:grid-cols/,
  );
});

test("a price is shown as given, and what has none says why", () => {
  const html = read(
    render("RoadList", {
      title: "Prices",
      items: [
        { id: "a", at: 1, name: "A", price: 543_00 },
        { id: "b", at: 2, name: "B", price: 253_50, from: true },
        { id: "c", at: 3, name: "C", priceDetail: "Not set yet" },
      ],
    }),
  );
  assert.match(html, /€543\|/);
  assert.match(html, /from \|€253\.50/);
  assert.match(html, /Not set yet/);
  assert.doesNotMatch(html, /NaN|undefined/);
});

test("screen readers get every stop of the strip, also those without room", () => {
  const html = render("RoadStrip", {
    at: 34,
    stops: [
      { at: 0, label: "Shop" },
      { at: 33, label: "Gate" },
      { at: 33.5, label: "A very long name for a small bridge" },
      { at: 34, label: "Last stop" },
    ],
  });
  const list = html.slice(html.indexOf("<ol"), html.indexOf("</ol>"));
  inOrder(list, ["Shop", "Gate", "bridge", "Last stop"]);
  assert.match(list, /aria-current="location"[^>]*>Here, 34 min up/);
  // Sighted people read "Here" where the end's own name would touch it.
  const ends = html.slice(html.indexOf("</ol>")).match(/[^>]*Last stop/g);
  assert.equal(ends?.length, 1);
  assert.match(html, /max-width:0[^>]*>Last stop/);
});

const costs = [
  { what: "week", count: 1, each: 900_00, amount: 900_00 },
  { what: "night", count: 3, each: 148_00, amount: 444_00 },
  {
    what: "fee",
    name: "Cleaning, once",
    count: 1,
    each: 75_00,
    amount: 75_00,
  },
  { what: "fee", name: "Visitor tax", count: 12, each: 2_00, amount: 24_00 },
];

function getWarnings(run) {
  const { warn } = console;
  const warnings = [];
  console.warn = (text) => warnings.push(text);
  try {
    run();
  } finally {
    console.warn = warn;
  }
  return warnings;
}

test("the cost is shown as given, and a wrong sum is told to the developer", () => {
  let html;
  const show = (total) => () => {
    html = read(render("StayCost", { title: "Nights", lines: costs, total }));
  };
  assert.deepEqual(getWarnings(show(1443_00)), []);
  for (const text of [
    "1 week at €900",
    "3 nights at €148",
    "Cleaning, once|",
    "Visitor tax, 12 × €2",
    "€1,443",
  ]) {
    assert.ok(html.includes(text), text);
  }
  const [warning] = getWarnings(show(1000_00));
  assert.match(warning, /€1,443 together and the total says €1,000/);
  assert.ok(html.includes("€1,000"));
});

test("nights that can't be had have a reason and no sum", () => {
  const html = render("StayCost", {
    title: "Nights",
    lines: costs,
    total: 1443_00,
    problem: "Four nights at least.",
    suggestion: { label: "Take 11 to 15 June", href: "/x" },
  });
  assert.match(html, /Four nights at least/);
  assert.match(html, /href="\/x"/);
  assert.doesNotMatch(html, /€/);
});

test("only rows that differ are in the table, and none is lost", () => {
  const items = ["A", "B"].map((name) => ({ id: name, name }));
  const html = render("SideBySide", {
    items,
    rows: [
      { label: "Price", values: ["€1", "€2"] },
      { label: "Dogs", values: ["Two", "Two"] },
      { label: "Signal", values: ["Good"] },
      { label: "Bath", values: [] },
    ],
  });
  const [table, folded] = html.split("</table>");
  inOrder(table, ["Price", "Signal"]);
  assert.doesNotMatch(table, /Dogs|Bath/);
  assert.match(table, /Not said/);
  inOrder(folded, ["The same in both", "Dogs", "Bath", "Not said"]);
  assert.equal(count(table, 'scope="col"'), 2);
  assert.equal(count(table, 'scope="row"'), 2);
});

test("one thing alone shows everything and asks for another", () => {
  const html = render("SideBySide", {
    items: [{ id: "a", name: "A" }],
    rows: [{ label: "Dogs", values: ["Two"] }],
    more: { label: "Keep another one", href: "/" },
  });
  assert.doesNotMatch(html, /<details/);
  inOrder(html, ["Dogs", "Two", "Keep another one"]);
});

test("the search is a plain form with what was asked in it", () => {
  const html = render("StaySearch", {
    action: "/houses",
    minDate: "2027-05-20",
    value: {
      arrive: "2027-06-11",
      leave: "2027-06-14",
      adults: 3,
      children: 1,
      dogs: 1,
    },
    folded: true,
  });
  assert.match(html, /<form[^>]*method="get"/);
  assert.match(html, /<form[^>]*action="\/houses"/);
  const get = (name) => {
    const [input] =
      html.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`)) ?? [];
    return input?.match(/value="([^"]*)"/)?.[1];
  };
  assert.deepEqual(["arrive", "leave", "adults", "children", "dogs"].map(get), [
    "2027-06-11",
    "2027-06-14",
    "3",
    "1",
    "1",
  ]);
  assert.match(read(html), /11 to 14 June, 4 of you, 1 dog/);
});

test("nights that are over go, are talked about, and don't stay folded", () => {
  const html = read(
    render("StaySearch", {
      minDate: "2027-05-20",
      value: { arrive: "2027-05-01", leave: "2027-05-04", adults: 3 },
      folded: true,
    }),
  );
  assert.match(html, /Those nights are over/);
  assert.match(html, /3 adults/);
  assert.doesNotMatch(html, /3 of you/);
});

const first = {
  "holiday homes list": "road-list",
  "cost of a stay": "stay-cost",
  "cleaning fee": "stay-cost",
  "stay search": "stay-search",
  "compare products": "side-by-side",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name);
  });
}
