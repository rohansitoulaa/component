import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const first = {
  "bar chart": "bar-chart",
  "column chart": "bar-chart",
  analytics: "bar-chart",
  "login page": "sign-in-form",
  "sign in form": "sign-in-form",
  "magic link": "sign-in-form",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { BarChart } from "@/library/bar-chart/bar-chart";
  import { SignInForm } from "@/library/sign-in-form/sign-in-form";
  globalThis.drawChart = (values, props) => renderToString(
    <BarChart title="Notes" summary="Some notes." {...props}
      items={values.map((value, index) => ({ label: "D" + index, longLabel: "Day " + index, value }))} />);
  globalThis.drawSignIn = (props) => renderToString(<SignInForm title="Sign in" {...props} />);
`);
new Function("require", code)(createRequire(import.meta.url));
const { drawChart, drawSignIn } = globalThis;
const toText = (html) =>
  html
    .replaceAll("<!-- -->", "")
    .replaceAll(/<[^>]*>/g, " ")
    .replaceAll(/\s+/g, " ");
const getHeights = (html) =>
  [...html.matchAll(/style="height:([\d.]+)%"/g)].map(([, height]) =>
    Number(height),
  );

test("the chart starts at zero and ends at a round number", () => {
  assert.deepEqual(getHeights(drawChart([8, 4, 0])), [100, 50, 0]);
  for (const [highest, top] of [
    [1, 2],
    [3, 4],
    [7, 8],
    [9, 10],
    [38, 40],
    [101, 200],
    [0.3, 0.4],
  ]) {
    const [height] = getHeights(drawChart([highest]));
    assert.ok(Math.abs(height - (highest / top) * 100) < 0.01, `${highest}`);
  }
  const large = toText(drawChart([1_240_000, 3]));
  assert.match(large, /2M/, "short on the lines");
  assert.match(large, /1,240,000/, "whole in the table");
});

test("a figure that couldn't be had is never a zero", () => {
  const html = drawChart([5, null, Number.NaN, 0]);
  assert.equal(getHeights(html).length, 2);
  const rows = toText(html);
  assert.match(rows, /Day 1 no figure/);
  assert.match(rows, /Day 2 no figure/);
  assert.match(rows, /Day 3 0/);
});

test("nothing at all is a sentence, and not a flat line", () => {
  for (const values of [[], [0, 0], [null]]) {
    const html = drawChart(values, {
      emptyText: "Nothing in these two weeks.",
    });
    assert.match(html, /Nothing in these two weeks\./);
    assert.doesNotMatch(html, /slider|<table/);
  }
  assert.doesNotMatch(drawChart([], { loading: true }), /Nothing to show/);
  assert.match(drawChart([3], { loading: true }), /aria-busy="true"/);
});

test("an address typed to sign in never gets into that of the page", () => {
  for (const props of [{}, { action: "/api/sign-in" }, { onSubmit() {} }])
    assert.match(drawSignIn(props), /<form[^>]*method="post"/);
  assert.match(drawSignIn({ onSubmit() {} }), /<button[^>]*disabled=""/);
  assert.doesNotMatch(drawSignIn({ action: "/a" }), /<button[^>]*disabled=""/);
  assert.doesNotMatch(drawSignIn({}), /password/i);
});
