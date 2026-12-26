import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  clickAt,
  expect,
  mouse,
  openPages,
  press,
  run,
  send,
  setSize,
  show,
} from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { BarChart } from "@/library/bar-chart/bar-chart";
  import { SignInForm } from "@/library/sign-in-form/sign-in-form";
  const cases = {
    chart: () => {
      const [items, setItems] = useState([5, 4, 4, 3, 5, 6, 5, 4, 6, 5, 3, 7, 8, null].map((value, index) =>
        ({ label: "Mon " + (index + 1), longLabel: "Day " + (index + 1), value })));
      window.setItems = setItems;
      return <BarChart title="Notes" summary="Some." items={items} compareFrom={7}
        names={["Week before", "This week"]} format={(value) => value + " notes"} />;
    },
    signIn: () => <SignInForm title="Sign in" onSubmit={async (email) => {
      (window.told ??= []).push(email);
      await new Promise((done) => setTimeout(done, 60));
      if (window.answer === "fails") throw new Error();
      return window.answer;
    }} />,
  };
  window.show = (name) => {
    const Case = cases[name];
    document.body.innerHTML = "<div></div>";
    createRoot(document.body.firstChild).render(<Case />);
  };
`);
openPages(code, ["bar-chart", "sign-in-form", "button", "text-field"]);

const chart = "document.querySelector('[role=slider]')";
const said = `${chart}.getAttribute('aria-valuetext')`;

test("the keyboard goes from bar to bar, and hears each", async () => {
  await show("chart");
  await run(`${chart}.focus()`);
  await expect(said, "Day 14, no figure", "it starts at the last one");
  const keys = [
    ["ArrowLeft", "Day 13, 8 notes"],
    ["ArrowRight", "Day 14, no figure"],
    ["ArrowRight", "Day 14, no figure"],
    ["Home", "Day 1, 5 notes"],
    ["ArrowLeft", "Day 1, 5 notes"],
    ["End", "Day 14, no figure"],
  ];
  for (const [key, words] of keys) {
    await press(key);
    await expect(said, words, key);
  }
  await press("Home");
  await run("setItems((items) => items.slice(0, 1))");
  await expect(said, "Day 1, 5 notes", "with only one left");
});

test("a finger or the mouse on a column shows it, above the chart", async () => {
  await show("chart");
  const [x, y, width] = await run(`(() => {
    const { x, y, width } = ${chart}.getBoundingClientRect();
    return [x, y, width];
  })()`);
  // High over the short bar: the whole column counts.
  await mouse("mouseMoved", x + (width / 14) * 3.5, y + 4, 0);
  await expect(said, "Day 4, 3 notes", "the mouse");
  const line = "document.querySelector('section p[aria-hidden]')";
  assert.equal(await run(`${line}.innerText`), "Day 4, 3 notes");
  assert.ok(
    await run(
      `${line}.getBoundingClientRect().bottom <= ${chart}.getBoundingClientRect().top`,
    ),
  );
  await clickAt(x + width - 2, y + 4);
  await expect(said, "Day 14, no figure", "a press at the edge");
});

test("from right to left the first bar is on the right, for all three", async () => {
  await show("chart");
  await run(`document.documentElement.dir = "rtl"`);
  const [x, y, width] = await run(`(() => {
    const { x, y, width } = ${chart}.getBoundingClientRect();
    return [x, y, width];
  })()`);
  await mouse("mouseMoved", x + width - 3, y + 5, 0);
  await expect(said, "Day 1, 5 notes", "the mouse at the right");
  await mouse("mouseMoved", x + (width / 14) * 1.5, y + 5, 0);
  await expect(said, "Day 13, 8 notes", "the mouse near the left");
  await mouse("mouseMoved", 1, 1, 0);
  await run(`${chart}.focus()`);
  await press("Home");
  await press("ArrowLeft");
  await expect(said, "Day 2, 4 notes", "to the left is onward");
});

for (const width of [320, 375, 768, 1440]) {
  test(`names under the bars don't touch at ${width}`, async () => {
    await setSize(width, 800);
    await show("chart");
    const result = await run(`(() => {
      const names = [...document.querySelectorAll("section .h-4 > span > span")]
        .filter((name) => name.checkVisibility())
        .map((name) => name.getBoundingClientRect());
      const touches = names.some((box, index) => index > 0 && box.left < names[index - 1].right + 4);
      const root = document.documentElement;
      return [names.length > 3, touches, root.scrollWidth <= root.clientWidth];
    })()`);
    assert.deepEqual(result, [true, false, true]);
  });
}

test("signing in: a wrong address isn't sent, and a failed one stays", async () => {
  await show("signIn");
  const button = "document.querySelector('button')";
  const field = "document.querySelector('input')";
  const status = "document.querySelector('form > div[role=status]').innerText";
  await click(field);
  await send("Input.insertText", { text: "odile@" });
  await click(button);
  await expect(`${field}.getAttribute('aria-invalid')`, "true", "it says so");
  assert.equal(await run(`document.activeElement === ${field}`), true);
  assert.equal(await run("window.told"), undefined);

  await send("Input.insertText", { text: "alder.example" });
  await run("window.answer = 'fails'");
  await click(button);
  await expect(status, "That didn’t get through. Try again.", "it failed");
  assert.equal(await run(`${field}.value`), "odile@alder.example");

  await run("window.answer = undefined");
  await click(button);
  await expect(
    status,
    "If we know that address, a link is on its way to it.",
    "it was sent",
  );
  await run("window.answer = 'Nobody checks this yet.'");
  await click(button);
  await expect(status, "Nobody checks this yet.", "what the caller says");
});
