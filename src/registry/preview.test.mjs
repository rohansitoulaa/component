import assert from "node:assert/strict";
import test from "node:test";
import "./library.mjs";

const { getPreviewHref, getTokenCss, readChange, readSearch } =
  await import("./preview.ts");

const options = {
  sticky: { type: "switch", label: "Sticky", default: true },
  crop: { type: "slider", label: "Crop", min: 0, max: 20, step: 1, default: 8 },
  side: {
    type: "select",
    label: "Side",
    values: ["start", "end"],
    default: "start",
  },
  color: { type: "color", label: "Colour", default: "var(--primary)" },
};
const toSearch = (href) =>
  Object.fromEntries(new URL(href, "http://localhost").searchParams);

test("an address carries every change there and back", () => {
  const state = {
    values: { sticky: false, crop: 0, side: "end", color: "#c2410c" },
    tokens: { "--primary": "#c2410c", "--radius": "12px" },
    mode: "light",
  };
  const href = getPreviewHref("a-section", options, state);
  assert.match(href, /^\/preview\/a-section\?/);
  assert.deepEqual(readSearch(options, toSearch(href)), state);
});

test("defaults stay out of the address", () => {
  assert.equal(getPreviewHref("a-section"), "/preview/a-section");
  const state = { values: { sticky: true, crop: 8 }, tokens: {} };
  assert.equal(
    getPreviewHref("a-section", options, state),
    "/preview/a-section",
  );
});

test("values an option doesn't take are dropped", () => {
  const { values } = readSearch(options, {
    sticky: "yes",
    crop: "900",
    side: "up",
    color: "url(x)",
    toString: "x",
  });
  assert.deepEqual(values, {});
  assert.deepEqual(readSearch(options, { crop: "", side: ["end"] }).values, {});
});

test("a token can't close the style it is put in", () => {
  const bad = {
    "--primary": "red;}body{display:none",
    "--radius": "1px}</style>",
    "--other": "#000000",
  };
  assert.deepEqual(readSearch({}, bad).tokens, {});
  assert.equal(getTokenCss({}), "");
});

test("the colours the gallery mixes get through", () => {
  const tokens = {
    "--accent": "color-mix(in oklab, #c2410c 16%, var(--card))",
    "--primary-foreground": "#ffffff",
  };
  const change = readChange({}, { type: "magpie:set", values: {}, tokens });
  assert.deepEqual(change.tokens, tokens);
  assert.match(getTokenCss(change.tokens), /^:root:root\{--accent:|--primary/);
});

test("other messages are ignored", () => {
  for (const data of [null, "x", 1, {}, { type: "other", values: {} }]) {
    assert.equal(readChange(options, data), undefined);
  }
});
