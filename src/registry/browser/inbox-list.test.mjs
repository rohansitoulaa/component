import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  clickAt,
  expect,
  getMiddle,
  openPages,
  run,
  setSize,
} from "./page.mjs";

/* "Got it" is pressed on one row while somebody reads the next. */

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { InboxList } from "@/library/inbox-list/inbox-list";
  const long = "The freezer in the back is acting up again and it was the door seal the last two times it did";
  const items = [0, 1, 2, 3].map((id) => ({
    id: "n" + id, title: id + ". " + long, text: "Moved the dough to one.",
    time: "23:40", isLead: id === 0,
    detail: "Odile Marchetti, for Reyes Okafor. Two answers, the last one at 02:15.",
  }));
  function List() {
    const [read, setRead] = useState([]);
    return <InboxList label="Notes" allReadText="That is all of it."
      items={items.map((item) => read.includes(item.id)
        ? { ...item, isRead: true, detail: "You read it." } : item)}
      onRead={async (id) => {
        await new Promise((done) => setTimeout(done, 60));
        if (window.fails) throw new Error();
        setRead((all) => [...all, id]);
      }} />;
  }
  document.body.innerHTML = "<div></div>";
  const root = createRoot(document.body.firstChild);
  root.render(<List />);
  window.drawWithoutMarks = () => root.render(
    <InboxList label="Orders" items={["1041", "1042"].map((id) => (
      { id, title: "Oak, 30 by 40", time: id, href: "#" }))} />);
`);

openPages(code, ["inbox-list", "button", "skeleton"]);

/** The place of every row and title, in each frame for half a second. */
const watch = `new Promise((done) => {
  const seen = new Set();
  const until = performance.now() + 500;
  (function look() {
    seen.add(JSON.stringify([...document.querySelectorAll("li, li h3, li time")]
      .map((each) => { const { x, y, width, height } = each.getBoundingClientRect();
        // A lighter title is narrower, and that moves nothing.
        return each.tagName === "LI" ? [x, y, width, height] : [x, y]; })));
    if (performance.now() < until) requestAnimationFrame(look);
    else done([...seen]);
  })();
})`;

for (const width of [320, 375, 768, 1440]) {
  test(`"Got it" doesn't move a row by a pixel, ${width}`, async () => {
    await setSize(width, 800);
    await expect("document.querySelectorAll('li').length", 4, "rows");
    for (const fails of [true, false]) {
      await run(`window.fails = ${fails}`);
      for (const row of [1, 3, 2, 4]) {
        const button = `document.querySelector("li:nth-child(${row}) button")`;
        await run(`${button}.scrollIntoView({ block: "center" })`);
        const places = run(watch);
        await clickAt(...(await getMiddle(button)));
        assert.equal((await places).length, 1, `row ${row}, fails: ${fails}`);
      }
      const unread = "document.querySelectorAll('[data-unread]').length";
      await expect(unread, fails ? 4 : 0, "what isn't read");
    }
  });
}

test("where nobody keeps who read what, no row says that it isn't read", async () => {
  await run("drawWithoutMarks()");
  await expect("document.querySelectorAll('li').length", 2, "rows");
  assert.doesNotMatch(await run("document.body.textContent"), /Not read/);
  assert.equal(await run("document.querySelectorAll('li button').length"), 0);
  assert.equal(
    await run("document.querySelectorAll('[data-unread]').length"),
    0,
  );
  // What stands in front needn't be a time.
  assert.equal(await run("document.querySelectorAll('li time').length"), 0);
});
