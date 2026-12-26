/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  clickAt,
  expect,
  getMiddle,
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
  import { RoadList, RoadStrip } from "@/library/road-list/road-list";
  import { SideBySide } from "@/library/side-by-side/side-by-side";
  import { StaySearch } from "@/library/stay-search/stay-search";
  const nights = { arrive: "2027-06-11", leave: "2027-06-14", adults: 4 };
  window.asked = [];
  const Search = (props) => <StaySearch minDate="2027-05-20" maxPeople={6} maxDogs={2}
    onSearch={(value) => { window.asked.push(value); return new Promise((done, fail) => Object.assign(window, { done, fail })); }}
    {...props} />;
  const Three = () => {
    const [ids, setIds] = useState(["A", "B", "C"]);
    return <SideBySide items={ids.map((id) => ({ id, name: id }))}
      rows={[{ label: "Price", values: ids }]}
      onRemove={(id) => setIds(ids.filter((each) => each !== id))} />;
  };
  const Renewed = () => {
    const [value, setValue] = useState(nights);
    return <><button id="renew" onClick={() => setValue({ ...nights, adults: 2, dogs: 1 })}>New</button><Search value={value} /></>;
  };
  const pages = {
    filled: () => <Search value={nights} />,
    empty: () => <Search />,
    folded: () => <Search value={nights} folded />,
    half: () => <Search value={{ arrive: "2027-06-11" }} />,
    renewed: () => <Renewed />,
    three: () => <Three />,
    strips: () => <div>{[0, 4, 11, 17, 19, 21, 27, 31, 34].map((at) => <RoadStrip key={at} at={at} data-strip stops={[
      { at: 0, label: "Shop, station" }, { at: 19, label: "Swimming place" },
      { at: 29, label: "The tarmac ends" }, { at: 34, label: "Last stop" }]} />)}</div>,
    road: () => <RoadList title="Road" items={[
      { id: "a", at: 6, name: "Smithy", href: "#smithy", text: <a id="other" href="#nights">Other nights</a>,
        action: <button id="keep" onClick={() => (window.kept = true)}>Keep</button> },
      { id: "b", at: 9, name: "Trough", href: "#trough", price: 100 }]} />,
  };
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => { const Page = pages[name]; root.render(<Page key={name} />); };
`);
openPages(code, [
  "button",
  "date-picker",
  "drawer",
  "number-stepper",
  "popover",
  "road-list",
  "side-by-side",
  "stay-search",
]);

const submit = `[...document.querySelectorAll("[type=submit]")].findLast((e) => e.offsetWidth)`;
const people = `document.querySelector("[aria-labelledby$=count]")`;
const more = (at) =>
  `document.querySelectorAll("[popover] [aria-label=Increase]")[${at}]`;

test("people are counted in the popup and sent with the nights", async () => {
  await show("filled");
  await click(people);
  await click(more(0));
  await click(more(1));
  await expect(`${people}.innerText.trim()`, "5 adults, 1 child");
  // Six is all there is room for.
  await click(more(0));
  await expect(`${people}.innerText.trim()`, "5 adults, 1 child");
  await press("Escape");
  await expect(`document.activeElement === ${people}`, true);
  await click(submit);
  await expect("asked.length", 1);
  assert.deepEqual(await run("asked[0]"), {
    arrive: "2027-06-11",
    leave: "2027-06-14",
    adults: 5,
    children: 1,
    dogs: 0,
  });
  // Waiting: a second press asks nothing.
  await run(`${submit}.closest("form").requestSubmit()`);
  assert.equal(await run("asked.length"), 1);
});

test("one can search without nights, but not with half of them", async () => {
  await show("empty");
  await click(submit);
  await expect("asked.length", 1);
  await show("half");
  await click(submit);
  await expect(
    `document.body.innerText.includes("Pick the day you leave.")`,
    true,
  );
  assert.equal(
    await run("document.activeElement.labels[0].innerText"),
    "Leave",
  );
  assert.equal(await run("asked.length"), 1);
});

test("a failure is said, and an answer about other people isn't", async () => {
  await show("filled");
  await click(submit);
  await expect("asked.length", 1);
  await run(`fail(new Error("down"))`);
  const status = `document.querySelector("form > p[role=status]").innerText`;
  await expect(status, "That didn’t go through. Try again.", "said");
  await click(submit);
  await expect("asked.length", 2);
  await expect(status, "");
  // The button turns while it waits, so nothing here ever stands still.
  await clickAt(
    ...(await getMiddle(
      `document.querySelector("[name=dogs]").closest("div").querySelector("[aria-label=Increase]")`,
    )),
  );
  await expect(`document.querySelector("[name=dogs]").value`, "1");
  await run(`done("Nobody has room for four.")`);
  await click(submit);
  await expect("asked.length", 3);
  assert.equal(await run(status), "");
});

test("a new search from outside takes the place of the old one", async () => {
  await show("renewed");
  await click(`document.getElementById("renew")`);
  await expect(`${people}.innerText.trim()`, "2 adults");
  await expect(`document.querySelector("[name=dogs]").value`, "1");
});

test("the folded line says what was searched, not what is being changed", async () => {
  await setSize(375, 700);
  await show("folded");
  const line = `document.querySelector("button[aria-haspopup=dialog]:not([popovertarget])")`;
  const start = "11 to 14 June, 4 of you";
  await expect(`${line}.firstChild.innerText`, start);
  await click(line);
  await click(`document.querySelector("dialog [aria-label=Increase]")`);
  await expect(`document.querySelector("dialog [name=adults]").value`, "5");
  assert.equal(await run(`${line}.firstChild.textContent`), start);
  await click(submit);
  await expect("asked.length", 1);
  await run("done()");
  await expect(`document.querySelector("dialog").open`, false);
  await expect(`${line}.firstChild.innerText`, "11 to 14 June, 5 of you");
  await expect(`document.activeElement === ${line}`, true);
});

test("taking one out moves the focus to the next, and to the page at the end", async () => {
  await show("three");
  const focused = "document.activeElement.ariaLabel";
  await click(`document.querySelectorAll("[data-remove]")[1]`);
  await expect(focused, "Take out C");
  await press("Enter");
  await expect(focused, "Take out A");
  await press("Enter");
  await expect("document.activeElement.tagName", "SECTION");
});

test("no two labels of the strip touch and none leaves it", async () => {
  await show("strips");
  for (const dir of ["ltr", "rtl"]) {
    await run(`document.documentElement.dir = "${dir}"`);
    for (const width of [320, 375, 480, 640, 768, 1024, 1440, 1920]) {
      await setSize(width, 700);
      const wrong =
        await run(`[...document.querySelectorAll("[data-strip]")].flatMap((strip) => {
        const all = strip.getBoundingClientRect();
        const labels = [...strip.querySelectorAll("span[style*=translate]")]
          .map((label) => ({ text: label.innerText, box: label.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0.5);
        if (labels.length < 2) return "too few";
        return labels.filter(({ box }, at) =>
          box.left < all.left - 1 || box.right > all.right + 1 ||
          labels.some(({ box: other }, index) => index !== at &&
            Math.abs(box.top - other.top) < 5 &&
            box.left < other.right + 8 && other.left < box.right + 8),
        ).map(({ text }) => text);
      }).join()`);
      assert.equal(wrong, "", `${dir} at ${width}`);
    }
  }
});

test("the whole row is the link, its stop fills, and what is in it still works", async () => {
  await show("road");
  await click(`document.getElementById("keep")`);
  assert.equal(await run("window.kept"), true);
  assert.equal(await run("location.hash"), "");
  await click(`document.getElementById("other")`);
  await expect("location.hash", "#nights");
  const row = `document.querySelectorAll("li")[1]`;
  const isFull = `(() => {
    const { backgroundColor, borderTopColor } = getComputedStyle(${row}.querySelector(".border-4"));
    return backgroundColor === borderTopColor;
  })()`;
  assert.equal(await run(isFull), false);
  // The number is as good as the name.
  const [x, y] = await getMiddle(`${row}.querySelector("p")`);
  await mouse("mouseMoved", x, y, 0);
  await expect(isFull, true, "under the mouse");
  await mouse("mousePressed", x, y);
  await mouse("mouseReleased", x, y, 0);
  await expect("location.hash", "#trough");
  await mouse("mouseMoved", 900, 690, 0);
  await expect(isFull, true, "with the focus");
});

test("the same day twice isn't a stay, and saying so moves nothing", async () => {
  await setSize(1440, 700);
  await show("empty");
  const fields = `document.querySelectorAll("[role=combobox]")`;
  const height = `document.querySelector("form").offsetHeight`;
  const before = await run(height);
  for (const at of [0, 1]) {
    await run(`${fields}[${at}].focus()`);
    await send("Input.insertText", { text: "11/6/2027" });
  }
  await click(submit);
  await expect(
    `document.querySelector("[aria-live]").innerText`,
    "Leave a day later, or more.",
  );
  assert.equal(await run("asked.length"), 0);
  assert.equal(await run(height), before);
  // Without a line under it, the bar is one row: a label and a field.
  assert.ok(before <= 106, `${before}px`);
});
