/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import { click, expect, openPages, press, run, show, wait } from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { MessageThread } from "@/library/message-thread/message-thread";
  const text = "The key is under the blue pot. ";
  // Every length, so that a guessed height is a wrong one.
  const make = (from, to) => Array.from({ length: to - from }, (_, at) => {
    const index = from + at;
    const base = { id: "m" + index, kind: "message", day: "Day " + Math.floor(index / 40), time: "09:00", text: index + " " + text.repeat(1 + (index * 7) % 9) };
    return index % 2 ? { ...base, from: "customer" }
      : { ...base, from: "business", writer: { kind: index % 4 ? "assistant" : "person", name: "Hattie" }, state: "delivered" };
  });
  const own = (more) => ({ id: "own", kind: "message", from: "business", writer: { kind: "person", name: "Hattie" }, day: "Today", time: "10:19", text: "Let him.", ...more });
  const customer = (id, more) => ({ id, kind: "message", from: "customer", day: "Today", time: "10:20", text: "Hello " + id, ...more });
  window.calls = [];
  const answer = (what) => (id) => { calls.push(what + " " + id); return new Promise((done, fail) => Object.assign(window, { done, fail })); };
  function Thread({ start, ...props }) {
    const [entries, set] = useState(start);
    Object.assign(window, {
      add: (...more) => set((all) => [...all, ...more]),
      put: (state) => set((all) => all.map((each) => each.id === "own" ? { ...each, state } : each)),
      drop: () => set((all) => all.filter(({ id }) => id !== "own")),
      swap: () => set([customer("other")]),
      older: () => set((all) => { const first = Number(all[0].id.slice(1)); return [...make(first - 50, first), ...all]; }),
    });
    return <div style={{ height: 600 }}><MessageThread customerName="Imogen" entries={entries}
      onRetry={answer("retry")} onCheck={answer("check")} onCancel={answer("cancel")} onOlder={answer("older")} {...props} /></div>;
  }
  const hebrew = "קבלה 4.pdf", arabic = "فاتورة.pdf";
  Object.assign(window, { customer, own });
  const pages = {
    long: () => <Thread start={make(1000, 1200)} hasOlder />,
    huge: () => <Thread start={make(0, 2000)} />,
    failed: () => <Thread start={[customer("one"), own({ state: "failed" })]} />,
    waiting: () => <Thread start={[customer("one"), own({ state: "waiting" })]} />,
    files: () => <Thread start={[customer("one", {
      text: "Look: \\u202E https://example.com/\\u202Egpj.exe and more",
      files: [{ name: "grate\\u202Egpj.exe", href: "#" }, { name: "\\u200F" + hebrew }, { name: "\\u2067" + arabic + "\\u2069", href: "#" }],
    })]} />,
    note: () => <Thread start={[customer("one"), own({ kind: "note", from: undefined, state: undefined })]} />,
    empty: () => <Thread start={[]} />,
  };
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => { const Page = pages[name]; root.render(<Page key={name} />); };
  window.box = () => document.querySelector("[role=region]");
  window.rowOf = (id) => document.querySelector("[data-id=" + id + "]");
  window.topOf = (id) => Math.round(rowOf(id).getBoundingClientRect().top);
  window.firstRow = () => [...document.querySelectorAll("[data-id]")]
    .find((row) => row.getBoundingClientRect().top >= box().getBoundingClientRect().top).dataset.id;
  window.heard = () => document.querySelector("[aria-live=polite]").innerText.trim();
`);
openPages(code, ["button", "message-thread"]);

const button = (text) =>
  `[...document.querySelectorAll("button")].find((each) => each.innerText.trim() === "${text}")`;
const settled = `new Promise((done) => setTimeout(done, 150))`;
/** Reads further up, and says which row is the first in sight and where. */
async function scrollUp(distance) {
  await run(`box().scrollTop = -${distance}; ${settled}`);
  const id = await run("firstRow()");
  return [id, await run(`topOf("${id}")`)];
}

test("it opens at the end and stays there", async () => {
  await show("long");
  assert.equal(await run("box().scrollTop"), 0);
  await run(`add(customer("new")); ${settled}`);
  const gap = await run(
    `box().getBoundingClientRect().bottom - rowOf("new").getBoundingClientRect().bottom`,
  );
  assert.ok(gap >= 0 && gap < 20, `${gap} below it`);
  assert.equal(await run("heard()"), "Imogen: Hello new");
  assert.equal(await run(`!!${button("1 new below")}`), false);
});

test("something new doesn't move what is being read", async () => {
  await show("long");
  const [id, top] = await scrollUp(3000);
  await run(`add(customer("n1")); ${settled}`);
  await run(`add(customer("n2", { text: "long ".repeat(200) })); ${settled}`);
  assert.ok(Math.abs((await run(`topOf("${id}")`)) - top) <= 1);
  await expect(`!!${button("2 new below")}`, true);
  await click(button("2 new below"));
  await expect(`document.activeElement === rowOf("n1")`, true);
  await expect(`!!${button("2 new below")}`, false);
  assert.ok(await run(`topOf("n1") < box().getBoundingClientRect().bottom`));
});

test("what you send yourself brings you to the end", async () => {
  await show("long");
  await scrollUp(3000);
  await run(`add(own({ state: "sending" })); ${settled}`);
  assert.equal(await run("box().scrollTop"), 0);
  assert.equal(await run("heard()"), "");
});

test("older ones load once near the top, and nothing jumps", async () => {
  await show("long");
  await run(`box().scrollTop = -1e6; ${settled}`);
  await run(`box().scrollTop += 100; ${settled}`);
  assert.deepEqual(await run("calls"), ["older undefined"]);
  const [id, top] = [await run("firstRow()"), await run("topOf(firstRow())")];
  await run(`older(); done(); ${settled}`);
  assert.ok(Math.abs((await run(`topOf("${id}")`)) - top) <= 1);
  assert.equal(await run("heard()"), "", "they aren't read out");
});

test("when older ones fail, only the button tries again", async () => {
  await show("long");
  await run(`box().scrollTop = -1e6; ${settled}`);
  await run(`fail(new Error("down")); ${settled}`);
  await expect(`!!${button("Try again")}`, true);
  await run(`box().scrollTop += 60; ${settled}`);
  assert.equal(await run("calls.length"), 1);
  await run(`box().scrollTop = -1e6; ${settled}`);
  assert.equal(await run("calls.length"), 1);
  await click(button("Try again"));
  await expect("calls.length", 2);
});

test("rows whose height was only guessed don't push the text away", async () => {
  await show("huge");
  await run(`box().scrollTop = -1e7; ${settled}`);
  // From the top down, each row gets its real height as it comes into sight.
  let jumps = 0;
  for (let step = 0; step < 25; step++) {
    const id = await run("firstRow()");
    const top = await run(`topOf("${id}")`);
    await run(`box().scrollTop += 150; ${settled}`);
    if (Math.abs((await run(`topOf("${id}")`)) - (top - 150)) > 2) jumps++;
  }
  assert.equal(jumps, 0);
});

test("a failed text goes out once, however often it is pressed", async () => {
  await show("failed");
  await expect(`!!${button("Send it again")}`, true);
  await run(
    `{ const again = ${button("Send it again")}; again.click(); again.click(); again.click(); }`,
  );
  assert.deepEqual(await run("calls"), ["retry own"]);
  await expect(`!!${button("Send it again")}`, false);
  await expect(`rowOf("own").innerText.includes("Sending.")`, true);
  assert.equal(await run(`document.activeElement === rowOf("own")`), true);
  await run(`put("sent"); done(); ${settled}`);
  await expect(`rowOf("own").innerText.includes("Sent.")`, true);
  assert.equal(await run("heard()"), "Sent.");
});

test("a try without an answer isn't called failed, and asking sends nothing", async () => {
  await show("failed");
  await click(button("Send it again"));
  await run(`fail(new Error("timeout")); ${settled}`);
  const row = `rowOf("own").innerText`;
  await expect(`${row}.includes("We don’t know if this went out.")`, true);
  assert.equal(await run(`!!${button("Send it again")}`), false);
  assert.equal(await run("heard()"), "We don’t know if this went out.");
  // The app's own "sending" was before that, so it isn't newer.
  await click(button("Check"));
  await expect("calls.at(-1)", "check own");
  await run(`put("delivered"); done(); ${settled}`);
  await expect(`${row}.includes("Delivered.")`, true);
});

test("a try that ends while the app still says sending isn't stuck there", async () => {
  await show("failed");
  await click(button("Send it again"));
  await run(`put("sending"); ${settled}`);
  await run(`fail(new Error("timeout")); ${settled}`);
  await expect(`rowOf("own").innerText.includes("We don’t know")`, true);
});

test("a message taken back leaves the focus in the thread", async () => {
  await show("waiting");
  await click(button("Don’t send it"));
  await run(`drop(); done(); ${settled}`);
  await expect("document.activeElement === box()", true);
});

test("a late answer about one conversation isn't shown in the next", async () => {
  await show("failed");
  await click(button("Send it again"));
  await run(`swap(); ${settled}`);
  await run(`fail(new Error("late")); ${settled}`);
  assert.equal(await run("heard()"), "");
  assert.equal(await run(`document.body.innerText.includes("know")`), false);
});

test("the first message ever is read out, too", async () => {
  await show("empty");
  await run(`add(customer("first")); ${settled}`);
  assert.equal(await run("heard()"), "Imogen: Hello first");
  // And later not twice.
  await wait(8200);
  assert.equal(await run("heard()"), "");
});

test("only what can be pressed is a stop", async () => {
  await show("failed");
  await press("Tab");
  await expect("document.activeElement === box()", true);
  await press("Tab");
  await expect(`document.activeElement === ${button("Send it again")}`, true);
});

test("a hidden character can't dress an .exe up as a .jpg", async () => {
  await show("files");
  assert.deepEqual(
    await run(
      `[...rowOf("one").querySelectorAll("bdi")].map((each) => each.textContent).slice(-4)`,
    ),
    ["https://example.com/gpj.exe", "grategpj.exe", "קבלה 4.pdf", "فاتورة.pdf"],
  );
  const link = `rowOf("one").querySelector("a")`;
  assert.equal(
    await run(`${link}.getAttribute("href")`),
    "https://example.com/gpj.exe",
  );
  // And what stands before a link doesn't turn it round.
  assert.equal(
    await run(`(() => {
      const text = ${link}.querySelector("bdi").firstChild;
      const at = (from) => { const range = new Range(); range.setStart(text, from); range.setEnd(text, from + 1); return range.getBoundingClientRect().left; };
      return at(0) < at(text.length - 1);
    })()`),
    true,
  );
});

test("a note that may not have been added says so, in its own words", async () => {
  await show("note");
  const says = (text) => run(`rowOf("own").innerText.includes("${text}")`);
  assert.equal(await says("Only your team sees this."), true);
  await run(`put("unknown"); ${settled}`);
  assert.equal(await says("We don’t know if this was added."), true);
  assert.equal(await says("Only your team"), false);
  assert.equal(await run("heard()"), "We don’t know if this was added.");
  await run(`put("failed"); ${settled}`);
  await click(button("Add it again"));
  await expect(`calls.join()`, "retry own");
  assert.equal(await says("Adding."), true);
});
