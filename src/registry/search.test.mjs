import assert from "node:assert/strict";
import test from "node:test";
import { groupByCategory } from "./groups.ts";
import { entries, find, namesIn } from "./library.mjs";

const first = {
  sliding: "slide-to-confirm",
  holding: "hold-button",
  likes: "like-button",
  favourite: "like-button",
  downloads: "download-button",
  notification: "notification-card",
  "turn on notifications": "bell-toggle",
  "I want a button that follows the mouse": "magnetic-button",
  "I would like a dark mode button": "theme-toggle",
  "hold to delete": "hold-button",
  "let people take back an accidental archive": "undo-button",
  "pay at checkout without accidental taps": "slide-to-confirm",
  "a button for a pricing page that stands out": "orbit-border-button",
  magn: "magnetic-button",
  "a neon sign for a nightclub": "neon-glow-button",
  rainbow: "prism-ring-button",
  "twinkling stars": "starfield-button",
  "frosted glass over a photo": "light-glass-button",
  "black slime that sticks to the cursor": "venom-button",
  "spider web": "spider-button",
  "water splash": "water-button",
  "a hole that follows the pointer": "liquid-carve-button",
  "fills with a wave on hover": "slide-fill-button",
  "material ripple": "ripple-button",
  "iron filings": "magnet-lines-button",
  "scramble the text like a hacker": "encrypt-button",
  "letters blur away on hover": "blur-lift-button",
  "an animated icon set": "animated-icon",
  "animated icon": "animated-icon",
  "trash icon": "animated-icon",
  gear: "animated-icon",
  "record a voice message": "send-button",
  "mute the sound": "volume-button",
  "a pill with a sliding marker": "segmented-control",
  "pick several answers in a quote form": "choice-chips",
  "multi select": "choice-chips",
  "survey answers as pills": "choice-chips",
  "show if the shop is online or offline": "status-switch",
  "unread count": "bell-toggle",
};

for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    const found = find(query);
    assert.equal(found[0], name);
    assert.ok(found.length <= 7, `too many results: ${found.join(", ")}`);
  });
}

test("emptying the trash finds the buttons that ask first", () => {
  const found = find("empty the trash safely");
  assert.deepEqual(found.slice(0, 2).toSorted(), [
    "hold-button",
    "inline-confirm-button",
  ]);
});

test("glow, liquid and water find every button of that kind", () => {
  const kinds = {
    glow: [
      "light-glass-button",
      "neon-glow-button",
      "orbit-border-button",
      "prism-ring-button",
      "starfield-button",
    ],
    liquid: [
      "liquid-carve-button",
      "liquid-switch",
      "slide-fill-button",
      "venom-button",
      "water-button",
    ],
    water: ["slide-fill-button", "water-button"],
  };
  for (const [query, names] of Object.entries(kinds)) {
    const found = find(query);
    for (const name of names) {
      assert.ok(found.includes(name), `${query} misses ${name}`);
    }
  }
});

test("icon button finds Icon Button first, not an icon", () => {
  assert.equal(find("icon button")[0], "icon-button");
});

test("an icon for a toolbar button finds the button and the icon", () => {
  assert.deepEqual(find("icon for a toolbar button").slice(0, 2), [
    "icon-button",
    "animated-icon",
  ]);
});

test("chips and filter find Choice Chips", () => {
  for (const query of ["chips", "filter"]) {
    assert.ok(find(query).includes("choice-chips"), query);
  }
});

test("a plural finds what the singular finds", () => {
  for (const [plural, singular] of [
    ["switches", "switch"],
    ["toggles", "toggle"],
  ]) {
    assert.deepEqual(find(plural), find(singular));
  }
  for (const name of ["switch", "squish-switch", "liquid-switch"]) {
    assert.ok(find("switches").includes(name));
  }
});

test("categories keep their order and hold everything", () => {
  const categories = groupByCategory(entries);
  const order = [
    "Buttons",
    "Inputs",
    "Cards",
    "Popups",
    "Navigation",
    "Data",
    "Status",
    "Sections",
    "Icons",
    "Text",
    "Transitions",
    "Effects",
  ];
  const names = categories.map(({ name }) => name);
  assert.deepEqual(
    names,
    order.filter((name) => names.includes(name)),
  );
  const listed = categories.flatMap(({ groups }) =>
    groups.flatMap(({ items }) => items),
  );
  assert.equal(listed.length, entries.length);
  for (const { name, groups } of categories) {
    if (name === "Buttons" || name === "Sections") continue;
    assert.deepEqual(
      groups.map((group) => group.name),
      [undefined],
      `${name} has sub-categories`,
    );
  }
});

test("Buttons has Animated, Toggle and Switch, the plain ones first", () => {
  const [buttons] = groupByCategory(entries);
  assert.deepEqual(
    buttons.groups.map(({ name }) => name),
    ["Animated", "Toggle", "Switch"],
  );
  const listed = buttons.groups.flatMap(({ items }) => items);
  assert.equal(listed.length, buttons.count);

  const [first, second, ...rest] = buttons.groups[0].items;
  assert.deepEqual([first.name, second.name], ["button", "icon-button"]);
  const titles = rest.map(({ title }) => title);
  assert.deepEqual(
    titles,
    titles.toSorted((a, b) => a.localeCompare(b)),
  );
});

test("the name of a category alone lists all of it", () => {
  for (const [query, category] of [
    ["button", "Buttons"],
    ["buttons", "Buttons"],
    ["butt", "Buttons"],
    ["input", "Inputs"],
    ["cards", "Cards"],
    ["effect", "Effects"],
    ["effects", "Effects"],
  ]) {
    const names = namesIn(category);
    if (names.length > 0) assert.deepEqual(find(query).toSorted(), names);
  }
});

test("a query that names buttons keeps the buttons", () => {
  const buttons = namesIn("Buttons");
  for (const [query, ...firsts] of [
    // Menu is that button with its list. One that opens a header shows three
    // lines, which State Icon draws.
    [
      "a menu button",
      "menu",
      "command-menu",
      "menu-item-card",
      "state-icon",
      "select",
    ],
    ["plus button", "number-stepper"],
    ["upload button", "file-upload"],
    ["radio button", "radio-group"],
  ]) {
    const found = find(query);
    assert.deepEqual(found.slice(0, firsts.length), firsts, query);
    for (const name of buttons) assert.ok(found.includes(name), query);
    assert.equal(found.length, firsts.length + buttons.length, query);
  }
});

test("a button that shakes finds the buttons, then the effect", () => {
  const buttons = namesIn("Buttons");
  const found = find("a button that shakes");
  assert.deepEqual(found.slice(0, buttons.length).toSorted(), buttons);
  assert.deepEqual(found.slice(buttons.length), ["impact-shake"]);
});

test("a button that matches stays beside a better match elsewhere", () => {
  const found = find("close button");
  assert.equal(found[0], "icon-button");
  assert.ok(found.includes("spider-button"));
});

test("the category named first comes first", () => {
  const cards = namesIn("Cards");
  const found = find("a card with a button");
  assert.deepEqual(found.slice(0, cards.length).toSorted(), cards);
  assert.ok(found.includes("button"));
});

test("type effect finds effects, not things to type in", () => {
  const inputs = namesIn("Inputs");
  const found = find("type effect");
  assert.ok(found.includes("slide-text-button"));
  assert.ok(!found.some((name) => inputs.includes(name)));
});

test("an empty query lists everything", () => {
  assert.equal(find("  ").length, entries.length);
});

test("nothing to look for finds nothing", () => {
  for (const query of ["the", "!!!", "I want something", "zebra"]) {
    assert.deepEqual(find(query), []);
  }
});
