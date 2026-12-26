import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  clickAt,
  expect,
  getMiddle,
  openPages,
  run,
  send,
  setSize,
  show,
} from "./page.mjs";

/* A link that somebody else has already dealt with, and links for a finger. */

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { FilterBar } from "@/library/filter-bar/filter-bar";
  import { InboxList } from "@/library/inbox-list/inbox-list";
  import { Pagination } from "@/library/pagination/pagination";
  const told = (window.told = []);
  const items = ["Out of small boxes.", "The rye is slow tonight, and nobody knows why it does that."]
    .map((title, id) => ({ id: "n" + id, title, time: "22:30", href: "#n" + id, detail: "Odile" }));
  const cases = {
    pages: () => <Pagination page={2} pages={5} getHref={(page) => "#p" + page}
      onPageChange={(page) => told.push(page)} />,
    filters: () => {
      const [kind, setKind] = useState("broken");
      window.setKind = setKind;
      return <FilterBar clearHref="#all" onChange={(values) => told.push(values.kind)}
        filters={[{ name: "kind", label: "Kind", value: kind, options: [{ value: "broken", label: "Broken" }] }]} />;
    },
    dots: () => <InboxList label="Notes" look="dot" items={items} />,
    paper: () => <InboxList label="Notes" items={items} />,
  };
  // The router, or a page that asks first.
  document.addEventListener("click", (event) => {
    if (window.isHandled) event.preventDefault();
  }, true);
  window.show = (name) => {
    const Case = cases[name];
    document.body.innerHTML = "<div></div>";
    createRoot(document.body.firstChild).render(<Case />);
  };
`);
openPages(code, ["filter-bar", "inbox-list", "pagination", "button", "select"]);

test("pagination leaves a link alone that was already dealt with", async () => {
  await show("pages");
  const three = `document.querySelector("a[href='#p3']")`;
  await run("window.isHandled = true");
  await click(three);
  assert.equal(await run("told.length"), 0);
  await run("window.isHandled = false");
  await click(three);
  await expect("told.join()", "3", "a press of its own");
});

test("clearing the filters does the same, and the focus finds a place", async () => {
  await show("filters");
  const clear = `document.querySelector("a[href='#all']")`;
  await run("window.isHandled = true");
  await click(clear);
  assert.equal(await run("told.length"), 0);
  assert.equal(await run(`Boolean(${clear})`), true, "nothing was cleared");
  // The one who dealt with it brings the page without filters.
  await run("setKind('')");
  await expect(`Boolean(${clear})`, false, "the link goes");
  await expect("document.activeElement.tagName", "BUTTON", "the focus");

  await run("window.isHandled = false; setKind('broken')");
  await expect(`Boolean(${clear})`, true, "the link is back");
  await click(clear);
  await expect("told.length", 1, "a press of its own");
  await expect("document.activeElement.tagName", "BUTTON", "the focus again");
});

for (const look of ["dots", "paper"]) {
  test(`${look}: a title is 44 pixels high for a finger, and no row grows`, async () => {
    await setSize(320, 700);
    const heights =
      "JSON.stringify([...document.querySelectorAll('li')].map((row) => row.offsetHeight))";
    await show(look);
    const before = await run(heights);
    await send("Emulation.setTouchEmulationEnabled", { enabled: true });
    await expect("matchMedia('(pointer: coarse)').matches", true, "a finger");
    assert.equal(await run(heights), before);
    for (const index of [0, 1]) {
      const link = `document.querySelectorAll("li a")[${index}]`;
      const [x, y] = await getMiddle(link);
      const height = await run(`${link}.getBoundingClientRect().height`);
      const reach = Math.max(height, 44) / 2 - 1;
      for (const top of [y - reach, y + reach]) {
        await run("location.hash = ''");
        await clickAt(x, top);
        await expect("location.hash", `#n${index}`, `${index} at ${top - y}`);
      }
    }
  });
}
