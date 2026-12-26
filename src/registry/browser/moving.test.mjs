/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/moving.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  expect,
  getMiddle,
  mouse,
  openPages,
  press,
  run,
  send,
  setSize,
  show,
  wait,
} from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { Board } from "@/library/board/board";
  import { jobs, stages } from "@/lib/smeech";
  import { SortableList, useMoving } from "@/library/sortable-list/sortable-list";
  const names = ["Hattie", "Wilf", "Tariq", "Office"];
  const toItems = (all) => all.map((name) => ({ id: name.toLowerCase(), name, detail: "Mobile" }));
  window.asked = [];
  const ask = (what) => new Promise((resolve, reject) => window.asked.push({ what, resolve, reject }));
  const List = ({ all = names, answers = true, ...props }) => {
    const [items, setItems] = useState(toItems(all));
    window.arrive = (next) => setItems(toItems(next));
    return <SortableList label="Who first" items={items} after="Then the assistant."
      onOrderChange={(ids) => {
        if (!answers) return void window.asked.push({ what: ids.join() });
        return ask(ids.join());
      }} {...props} />;
  };
  const Two = () => {
    const [lists, setLists] = useState([
      { id: "a", items: ["a1", "a2", "a3"] }, { id: "b", items: ["b1", "b2"] }, { id: "c", items: [] }]);
    window.arrive = setLists;
    const m = useMoving({ lists, lift: "item", canLand: (id, to) => to === "c" ? "C is full." : true,
      onMove: (moved) => ask(moved.id + " to " + moved.to.list + moved.to.index),
      say: ({ what, id, to, count, refused }) => [what, id, to.list, to.index, count, refused].join(" ") });
    window.held = m.held;
    return <div ref={m.rootRef}><span role="status" data-moving-status="" />
      <div style={{ display: "flex", gap: 20 }}>
        {m.lists.map((list) => <ol key={list.id} data-moving-list={list.id} style={{ width: 200, minHeight: 200, display: "flex", flexDirection: "column", gap: 8 }}>
          {list.items.map((id) => <li key={id} data-moving-item={id} style={{ height: 50 }}>
            <a href="#there">{id}</a> <button data-moving-handle={id}>Move</button> <i>{m.states.get(id)?.state}</i></li>)}
        </ol>)}
      </div></div>;
  };
  const toCard = ({ stage, amount, ...job }) => ({ ...job, column: stage, amount: amount && "£" + amount, href: "#" + job.id });
  const Jobs = ({ all = jobs.map(toCard), at = stages, ...props }) => {
    const [cards, setCards] = useState(all);
    window.put = (id, column) => setCards((old) => old.map((card) => card.id === id ? { ...card, column } : card));
    return <Board title="Jobs" cards={cards} onMove={(id, to, index) => ask([id, to, index].join(" "))}
      columns={at.map((each) => ({ ...each, total: "£65", effect: each.id === "swept" ? (card) => card.name + " gets a text" : undefined,
        accepts: each.id === "paid" ? (card) => !!card.amount || "It has no price yet." : undefined }))} {...props} />;
  };
  const cases = {
    board: () => <Jobs />,
    boardChecked: () => <Jobs onCheck={() => ask("check")} />,
    boardFixed: () => <Jobs order="fixed" />,
    boardFull: () => <Jobs className="h-[600px]" all={[...jobs.map(toCard), ...Array.from({ length: 200 }, (_, at) => ({ id: "old" + at, column: "swept", name: "Flue " + at, detail: "Last winter" }))]} />,
    boardWild: () => <Jobs at={[...stages, ...["f", "g", "h", "i"].map((id) => ({ id, name: "Waiting for the parts from the other side " + id }))]}
      all={[...jobs.map(toCard), { id: "x", column: "asked", name: "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch".repeat(2), detail: "W".repeat(90), amount: "£1,234,567.89", movedBy: "Wilf moved this just now." }, { id: "l", column: "asked", name: "Locked", locked: "The invoice is out" }]} />,
    boardLoading: () => {
      const [isLoading, setLoading] = useState(true);
      window.load = () => setLoading(false);
      return <Board title="Jobs" columns={stages} cards={isLoading ? [] : jobs.map(toCard)} loading={isLoading} onMove={() => {}} />;
    },
    list: () => <List />,
    quick: () => <List answers={false} />,
    checked: () => <List onCheck={() => ask("check")} />,
    walls: () => <SortableList label="x" onOrderChange={(ids) => void window.asked.push({ what: ids.join() })}
      items={[{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C", locked: "Always third" }, { id: "d", name: "D" }]} />,
    long: () => <div><p style={{ height: 300 }}>Above</p><List answers={false} all={Array.from({ length: 60 }, (_, at) => "Row" + at)} /></div>,
    many: () => <List answers={false} all={Array.from({ length: 200 }, (_, at) => "Row" + at)} />,
    uneven: () => <SortableList label="x" onOrderChange={(ids) => void window.asked.push({ what: ids.join() })}
      items={[{ id: "a", name: "A" }, { id: "b", name: "B", detail: "Long words again and again. ".repeat(20) }, { id: "c", name: "C" }]} />,
    two: () => <Two />,
  };
  let root;
  window.show = (name) => {
    root?.unmount();
    document.body.innerHTML = "<div></div>";
    root = createRoot(document.body.firstChild);
    window.asked = [];
    const Case = cases[name];
    root.render(<Case />);
  };
`);
openPages(code, ["sortable-list", "board", "button", "drawer"]);

const row = (id) => `document.querySelector('[data-moving-item="${id}"]')`;
const handle = (id) => `document.querySelector('[data-moving-handle="${id}"]')`;
const order = `[...document.querySelectorAll("[data-moving-list]")].map((list) => [...list.querySelectorAll("[data-moving-item]")].map((each) => each.dataset.movingItem).join()).join(" | ")`;
const said = `document.querySelector("[data-moving-status]").textContent`;
const asked = `asked.map(({ what }) => what).join(" | ")`;
const copies = `document.querySelectorAll("[data-moving-copy]").length`;
/** Nothing of a drag is left on the elements. */
const isTidy = `!document.querySelector("[data-moving-copy], [data-moving]") && [...document.querySelectorAll("[data-moving-item], [data-moving-list]")].every((each) => !each.style.transform && !each.style.opacity && !each.style.paddingBottom)`;

/** Takes it and goes there in steps, without letting go. */
async function drag(from, [x, y], steps = 6) {
  const [startX, startY] = await getMiddle(from);
  await mouse("mouseMoved", startX, startY, 0);
  await mouse("mousePressed", startX, startY);
  for (let step = 1; step <= steps; step++) {
    await mouse(
      "mouseMoved",
      startX + ((x - startX) * step) / steps,
      startY + ((y - startY) * step) / steps,
    );
  }
  await wait(40);
}
const letGo = (x, y) => mouse("mouseReleased", x, y, 0);
const touch = (type, points) =>
  send("Input.dispatchTouchEvent", {
    type,
    touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  });
const pressAlt = async (key) => {
  const event = { key, code: key, modifiers: 1 };
  await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
};

test("a row follows the mouse, the others make room, and it lands", async () => {
  await show("list");
  const [x, y] = await getMiddle(row("hattie"));
  await drag(handle("tariq"), [x, y]);
  assert.equal(await run(copies), 1);
  await expect(said, "first of four.", "where it is");
  await expect(
    `Math.round(new DOMMatrix(getComputedStyle(${row("hattie")}).transform).f / ${row("hattie")}.offsetHeight)`,
    1,
    "the first one steps down",
  );
  // The number is the one it would get.
  assert.equal(
    await run(
      `document.querySelector("[data-moving-copy] [data-moving-number]").textContent`,
    ),
    "1",
  );
  await letGo(x, y);
  await expect(order, "tariq,hattie,wilf,office", "the new order");
  await expect(said, "Tariq, now first of four.", "said");
  await expect(isTidy, true, "nothing left over");
  assert.equal(await run(asked), "tariq,hattie,wilf,office");
  assert.match(await run(`${row("tariq")}.textContent`), /Saving/);
  await run(
    `arrive(["Tariq", "Hattie", "Wilf", "Office"]); asked[0].resolve()`,
  );
  await expect(
    `${row("tariq")}.textContent.includes("Saved")`,
    true,
    "it is saved",
  );
  // A click isn't a drag, and a drag isn't a click.
  assert.equal(await run(`!!document.querySelector(":popover-open")`), false);
});

test("back where it was: Escape, the window losing the focus, a drop in place", async () => {
  await show("list");
  const start = "hattie,wilf,tariq,office";
  const [x, y] = await getMiddle(row("hattie"));
  for (const [name, stop] of [
    ["Escape", () => press("Escape")],
    ["blur", () => run(`dispatchEvent(new Event("blur")); 0`)],
    ["resize", () => setSize(900, 700)],
  ]) {
    await drag(handle("tariq"), [x, y]);
    assert.equal(await run(copies), 1, name);
    await stop();
    await expect(isTidy, true, `${name} tidies up`);
    assert.equal(await run(order), start, name);
    await expect(said, "Tariq is back, third of four.", name);
    await letGo(x, y);
    await wait(50);
    assert.equal(await run(asked), "", `${name}: nothing is sent`);
  }
  // Tab doesn't take the focus away from what is held.
  await drag(handle("tariq"), [x, y]);
  await press("Tab");
  assert.equal(await run(copies), 1);
  await press("Escape");
  await letGo(x, y);
});

test("by key: at once, one save at a time, and the focus stays", async () => {
  await show("list");
  await run(`${handle("office")}.focus()`);
  await pressAlt("ArrowUp");
  await pressAlt("ArrowUp");
  await pressAlt("ArrowUp");
  await expect(order, "office,hattie,wilf,tariq", "three up");
  await expect(said, "Office, now first of four.", "said");
  assert.equal(
    await run(`document.activeElement === ${handle("office")}`),
    true,
  );
  assert.equal(await run(asked), "hattie,wilf,office,tariq");
  await run("asked[0].resolve()");
  await expect(
    asked,
    "hattie,wilf,office,tariq | office,hattie,wilf,tariq",
    "only the last one follows",
  );
  // Further than the end is the end.
  await pressAlt("ArrowUp");
  await expect(said, "Office is back, first of four.", "at the end");
});

test("by menu, with one hand and with the keyboard", async () => {
  await show("quick");
  await click(handle("tariq"));
  const items = `[...document.querySelectorAll(":popover-open [role=menuitem]")]`;
  await expect(
    `${items}.map((each) => each.textContent).join()`,
    "To the top,Up,Down,To the end",
    "the menu",
  );
  await click(`${items}[0]`);
  await expect(order, "tariq,hattie,wilf,office", "to the top");
  assert.equal(
    await run(`document.activeElement === ${handle("tariq")}`),
    true,
  );
  await press("Enter");
  await expect(
    `document.activeElement.textContent`,
    "To the top",
    "the first choice",
  );
  assert.equal(
    await run(`document.activeElement.getAttribute("aria-disabled")`),
    "true",
  );
  await press("End");
  await press("Enter");
  await expect(order, "hattie,wilf,office,tariq", "to the end");
  assert.equal(
    await run(`document.activeElement === ${handle("tariq")}`),
    true,
  );
  await press("Enter");
  await press("Escape");
  await expect(`!!document.querySelector(":popover-open")`, false, "closed");
  assert.equal(
    await run(`document.activeElement === ${handle("tariq")}`),
    true,
  );
});

test("not saved: it goes back, says so, and can be tried again", async () => {
  await show("list");
  await run(`${handle("tariq")}.focus()`);
  await pressAlt("ArrowUp");
  await run(`asked[0].resolve({ refused: "" })`);
  await expect(order, "hattie,wilf,tariq,office", "back");
  const words = "That didn’t save. Tariq is third again.";
  await expect(said, words, "said");
  assert.ok((await run(`${row("tariq")}.textContent`)).includes(words));
  const again = `${row("tariq")}.querySelector("button:not([data-moving-handle])")`;
  await click(again);
  await expect(order, "hattie,tariq,wilf,office", "once more");
  assert.equal(
    await run(`document.activeElement === ${handle("tariq")}`),
    true,
    "the button is gone, the focus isn't",
  );
  assert.equal(await run("asked.length"), 2);
});

test("no answer: nobody knows, and looking comes before moving again", async () => {
  await show("checked");
  await run(`${handle("tariq")}.focus()`);
  await pressAlt("ArrowUp");
  await run(`asked[0].reject(new Error("timeout"))`);
  await expect(said, "Tariq. We don’t know if this was saved.", "said");
  assert.equal(await run(order), "hattie,tariq,wilf,office");
  await pressAlt("ArrowUp");
  await wait(50);
  assert.equal(await run(order), "hattie,tariq,wilf,office", "it stays");
  const ask = `${row("tariq")}.querySelector("button:not([data-moving-handle])")`;
  await click(ask);
  await expect(asked, "hattie,tariq,wilf,office | check", "it looks");
  await run("asked[1].reject()");
  await expect(said, "Tariq. Still no answer.", "again none");
  await click(ask);
  // The server never got it.
  await run(
    `arrive(["Hattie", "Wilf", "Tariq", "Office"]); asked[2].resolve()`,
  );
  await expect(order, "hattie,wilf,tariq,office", "what is true");
  await expect(said, "The list has changed. Tariq is third of four.", "said");
  await pressAlt("ArrowUp");
  await expect(order, "hattie,tariq,wilf,office", "now it moves");
});

test("new data while a row is held: nothing is lost, doubled or torn away", async () => {
  await show("list");
  const [x, y] = await getMiddle(row("hattie"));
  await drag(handle("tariq"), [x, y - 4]);
  await run(`arrive(["Hattie", "Anna", "Wilf", "Tariq", "Office"])`);
  await wait(100);
  assert.equal(await run(copies), 1, "still in the hand");
  await letGo(x, y - 4);
  await expect(order, "tariq,hattie,anna,wilf,office", "with the new one");
  await expect(isTidy, true, "tidy");
  // Its own row goes away.
  await drag(handle("anna"), [x, y]);
  await run(`arrive(["Hattie", "Wilf", "Tariq", "Office"])`);
  await expect(said, "It isn’t in the list any more.", "gone");
  await expect(isTidy, true, "tidy again");
  await letGo(x, y);
  assert.equal(await run("asked.length"), 1);
  // It was moved here to the top, and Wilf is taken out elsewhere.
  await run(`arrive(["Hattie", "Tariq", "Office"])`);
  await expect(order, "tariq,hattie,office", "both count");
});

test("a row that stays is never passed", async () => {
  await show("walls");
  assert.match(await run(`${row("c")}.textContent`), /Always third/);
  const [x, y] = await getMiddle(row("d"));
  await drag(handle("a"), [x, y + 20]);
  await letGo(x, y + 20);
  await expect(order, "b,a,c,d", "up to the wall");
  assert.equal(await run(asked), "b,a,c,d");
});

test("rows of different heights swap half way", async () => {
  await show("uneven");
  const height = await run(`${row("b")}.offsetHeight`);
  assert.ok(height > 80);
  const [x, y] = await getMiddle(handle("a"));
  await drag(handle("a"), [x, y + height * 0.4]);
  await letGo(x, y + height * 0.4);
  await expect(isTidy, true, "tidy");
  assert.equal(await run(order), "a,b,c");
  await drag(handle("a"), [x, y + height * 0.6]);
  await letGo(x, y + height * 0.6);
  await expect(order, "b,a,c", "past the middle");
});

test("at the edge the page scrolls, and the row lands where it is let go", async () => {
  await show("long");
  const [x, y] = await getMiddle(handle("row2"));
  await drag(handle("row2"), [x, 690]);
  await wait(900);
  assert.ok((await run("scrollY")) > 200, `${await run("scrollY")}`);
  assert.equal(await run(copies), 1);
  await mouse("mouseMoved", x, 400);
  await wait(80);
  const at = await run("scrollY");
  await wait(200);
  assert.equal(await run("scrollY"), at, "away from the edge it stops");
  await letGo(x, 400);
  await expect(isTidy, true, "tidy");
  const [, middle] = await getMiddle(row("row2"));
  assert.ok(Math.abs(middle - 400) < 60, `${middle}`);
  assert.ok(y < 690);
});

test("on a phone: a swipe scrolls, the handle lifts, a second finger does nothing", async () => {
  await setSize(375, 600);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await show("long");
  // A finger on the names.
  await touch("touchStart", [[200, 500]]);
  for (let y = 480; y >= 200; y -= 20) {
    await touch("touchMove", [[200, y]]);
    await wait(16);
  }
  assert.equal(await run(copies), 0);
  await touch("touchEnd", []);
  await wait(600);
  assert.ok((await run("scrollY")) > 100, "the page went on");
  assert.equal(await run(asked), "");
  await run("scrollTo(0, 0)");
  const [x, y] = await getMiddle(handle("row1"));
  await touch("touchStart", [[x, y]]);
  for (let step = 1; step <= 8; step++) {
    await touch("touchMove", [[x, y - step * 8]]);
    await wait(16);
  }
  assert.equal(await run(copies), 1);
  await touch("touchStart", [
    [x, y - 64],
    [250, 500],
  ]);
  await touch("touchMove", [
    [x, y - 64],
    [250, 300],
  ]);
  await wait(50);
  assert.equal(await run(copies), 1, "still held");
  assert.equal(await run("scrollY"), 0);
  await touch("touchEnd", []);
  await expect(isTidy, true, "tidy");
  assert.match(await run(order), /^row1,row0,row2/);
});

test("between lists: held for a moment on a phone, at once with a mouse", async () => {
  await show("two");
  const b1 = await getMiddle(row("b1"));
  await drag(row("a2"), [b1[0], b1[1] + 6]);
  await expect(said, "over a2 b 0 3 ", "over the other list");
  await letGo(b1[0], b1[1] + 6);
  await expect(order, "a1,a3 | a2,b1,b2 | ", "it is there");
  assert.equal(await run("location.hash"), "", "its link wasn't followed");
  assert.equal(await run(asked), "a2 to b0");
  // Somebody else has moved it meanwhile, and ours wasn't taken.
  await run(
    `arrive([{ id: "a", items: ["a1", "a3"] }, { id: "b", items: ["b1", "b2"] }, { id: "c", items: ["a2"] }])`,
  );
  await run(`asked[0].resolve({ refused: "Too late." })`);
  await expect(order, "a1,a3 | b1,b2 | a2", "once, where the server has it");
  await expect(isTidy, true, "tidy");

  // Where it isn't taken it goes back, and nothing is sent.
  const [cx] = await getMiddle(
    `document.querySelector('[data-moving-list="c"]')`,
  );
  await drag(row("a1"), [cx, 120]);
  assert.equal(await run("held.refused"), "C is full.");
  await letGo(cx, 120);
  await expect(said, "refused a1 a 0 2 C is full.", "why");
  assert.equal(await run("asked.length"), 1);
  await expect(isTidy, true, "back");

  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const [x, y] = await getMiddle(row("a3"));
  await touch("touchStart", [[x, y]]);
  await wait(150);
  assert.equal(await run(copies), 0, "not yet");
  await wait(250);
  assert.equal(await run(copies), 1, "after 300 ms");
  for (let step = 1; step <= 6; step++)
    await touch("touchMove", [[x + ((b1[0] - x) * step) / 6, y]]);
  await touch("touchEnd", []);
  await expect(order, "a1 | b1,a3,b2 | a2", "over there");
  // Two fingers before that are a pinch.
  const [px, py] = await getMiddle(row("a1"));
  await touch("touchStart", [[px, py]]);
  await touch("touchStart", [
    [px, py],
    [px + 90, py + 90],
  ]);
  await wait(400);
  assert.equal(await run(copies), 0);
  await touch("touchEnd", []);
});

test("somebody else moves the held one on: it is let go of", async () => {
  await show("two");
  const b1 = await getMiddle(row("b1"));
  await drag(row("a2"), b1);
  await run(
    `arrive([{ id: "a", items: ["a1", "a3"] }, { id: "b", items: ["b1", "b2"] }, { id: "c", items: ["a2"] }])`,
  );
  await expect(said, "changed a2 c 0 1 ", "said");
  await expect(isTidy, true, "tidy");
  await letGo(...b1);
  assert.equal(await run(order), "a1,a3 | b1,b2 | a2");
  assert.equal(await run(asked), "");
});

test("with less motion nothing travels", async () => {
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await show("list");
  const [x, y] = await getMiddle(row("hattie"));
  await drag(handle("tariq"), [x, y]);
  const shift = `new DOMMatrix(getComputedStyle(${row("hattie")}).transform).f === ${row("hattie")}.offsetHeight`;
  assert.equal(await run(shift), true, "there at once");
  await letGo(x, y);
  assert.equal(await run(isTidy), true, "no way back to watch");
  assert.equal(
    await run(
      "document.getAnimations().filter((each) => each.playState === 'running' && each.effect.target.closest('li')).length",
    ),
    0,
  );
});

test("200 rows: no frame waits for the code", async () => {
  await show("many");
  await run(`(() => {
    window.took = [];
    const { requestAnimationFrame: next } = window;
    window.requestAnimationFrame = (run) => next((time) => {
      const start = performance.now();
      run(time);
      document.body.offsetHeight;
      took.push(performance.now() - start);
    });
  })()`);
  const [x, y] = await getMiddle(handle("row1"));
  await drag(handle("row1"), [x, y + 500], 60);
  await letGo(x, y + 500);
  const took = await run("took.toSorted((a, b) => b - a)");
  assert.ok(took.length > 20);
  // The worst but one, because the computer does other things too.
  assert.ok(took[1] < 16, took.slice(0, 5).join());
});

const inView = (words) =>
  `[...document.querySelectorAll("section button, section p, section span")].filter((each) => each.checkVisibility() && !each.closest(".sr-only") && each.textContent.includes("${words}")).length > 0`;
const choice = (words) =>
  `[...document.querySelectorAll(":popover-open [role^=menuitem], dialog[open] li button")].find((each) => each.textContent.startsWith("${words}"))`;
const tab = (words) =>
  `[...document.querySelectorAll("[aria-pressed]")].find((each) => each.textContent.startsWith("${words}"))`;

test("board: a card goes to another column, which says what follows", async () => {
  await setSize(1440, 900);
  await show("board");
  const [x, y] = await getMiddle(row("pask"));
  await drag(row("rudd"), [x, y - 30]);
  assert.equal(await run(inView("Imogen Rudd gets a text")), true);
  await expect(
    said,
    "Swept, first of three. Imogen Rudd gets a text.",
    "also said",
  );
  await letGo(x, y - 30);
  await expect(
    order,
    "corbin,tarn-lane-2 | fell,reading-room | strand,plough | rudd,pask,st-brides | lowther",
    "it is there",
  );
  await expect(
    said,
    "Imogen Rudd, from Booked to Swept, first of three.",
    "said",
  );
  assert.equal(await run(asked), "rudd swept 0");
  await run(`put("rudd", "swept"); asked[0].resolve()`);
  await expect(inView("Saved"), true, "saved");
  await expect(isTidy, true, "tidy");
});

test("board: a column that says no, and a server that says no", async () => {
  await setSize(1440, 900);
  await show("board");
  const [x, y] = await getMiddle(row("lowther"));
  await drag(row("corbin"), [x, y]);
  assert.equal(await run(inView("It has no price yet.")), true, "over it");
  await letGo(x, y);
  await expect(said, "Corbin stays in Asked. It has no price yet.", "after it");
  assert.equal(await run("asked.length"), 0);
  await click(handle("fell"));
  await click(choice("Booked"));
  await expect(
    said,
    "Fell, from Price sent to Booked, first of four.",
    "by menu",
  );
  await expect(
    `document.activeElement === ${handle("fell")}`,
    true,
    "the focus went with it",
  );
  await run(`asked[0].resolve({ refused: "There’s no date yet." })`);
  await expect(
    said,
    "Fell stays in Price sent. There’s no date yet.",
    "and why",
  );
  await expect(
    `document.activeElement === ${handle("fell")}`,
    true,
    "and came back with it",
  );
  assert.match(await run(order), /\| fell,reading-room \|/);
});

test("board: the menu has every place, and shows what can't be", async () => {
  await setSize(1440, 900);
  await show("board");
  await click(handle("corbin"));
  await expect(
    `[...document.querySelectorAll(":popover-open [role^=menuitem]")].map((each) => each.innerText.replace(/\\n+/, ": ") + (each.ariaChecked === "true" ? " ✓" : "") + (each.ariaDisabled === "true" ? " ✕" : "")).join(", ")`,
    "Asked ✓, Price sent, Booked, Swept: Corbin gets a text, Paid: It has no price yet. ✕, To the top ✕, Up ✕, Down, To the end",
    "the choices",
  );
  // The one it is in is no move.
  await click(choice("Asked"));
  await expect(`!!document.querySelector(":popover-open")`, false, "closed");
  assert.equal(await run("asked.length"), 0);
  await setSize(1440, 420);
  await click(handle("reading-room"));
  await wait(200);
  assert.equal(
    await run(
      `(() => { const menu = document.querySelector(":popover-open").getBoundingClientRect(); return menu.top >= 0 && menu.bottom <= innerHeight; })()`,
    ),
    true,
    "all of it is on a low screen",
  );
  await press("Escape");
  await show("boardFixed");
  await click(handle("corbin"));
  await expect(`!!${choice("To the top")}`, false, "the app sorts");
});

test("board: on a phone by drawer, and it follows the card there and back", async () => {
  await setSize(375, 700);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await show("boardChecked");
  await click(tab("Booked"));
  await click(handle("rudd"));
  await click(choice("Swept"));
  const chosen = `document.querySelector("[aria-pressed=true]").textContent.split(",")[0]`;
  await expect(chosen, "Swept3", "it shows where the card went");
  await expect(
    `document.querySelector("[aria-pressed=true]").getBoundingClientRect().right <= innerWidth`,
    true,
    "its name isn't cut off",
  );
  await expect(
    `!document.querySelector("dialog[open]") && document.activeElement === ${handle("rudd")}`,
    true,
    "the focus is on it",
  );
  await run(`asked[0].resolve({ refused: "" })`);
  await expect(chosen, "Booked3", "and back");
  assert.equal(
    await run(inView("That didn’t save. Imogen Rudd is in Booked again.")),
    true,
  );
  assert.equal(await run(`document.activeElement === ${handle("rudd")}`), true);
  // Somewhere else by then, it still hears of it.
  await click(handle("strand"));
  await click(choice("Swept"));
  await expect(chosen, "Swept3", "there");
  await click(tab("Asked"));
  await run("asked[1].reject(new Error('timeout'))");
  await expect(
    inView("Strand. We don’t know if this was saved."),
    true,
    "in sight",
  );
  await click(
    `[...document.querySelectorAll("section button")].find((each) => each.textContent === "Show, Strand")`,
  );
  await expect(chosen, "Swept3", "one press away");
  // The server never got it.
  await click(
    `[...document.querySelectorAll("section button")].find((each) => each.textContent === "Check, Strand")`,
  );
  await run("asked[2].resolve()");
  await expect(said, "Strand is in Booked now.", "what is true");
  await expect(chosen, "Booked3", "it is shown");
});

test("board: a finger scrolls a column, and a held card scrolls it at its edge", async () => {
  await setSize(1000, 700);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await show("boardFull");
  const list = `document.querySelector('[data-moving-list="swept"]').parentElement`;
  await run(`${list}.scrollIntoView({ inline: "nearest" }); 0`);
  await wait(50);
  const [x, y] = await getMiddle(row("old1"));
  await touch("touchStart", [[x, y]]);
  for (let step = 1; step <= 10; step++) {
    await touch("touchMove", [[x, y - step * 15]]);
    await wait(16);
  }
  await touch("touchEnd", []);
  await wait(500);
  assert.equal(await run(copies), 0);
  const swiped = await run(`${list}.scrollTop`);
  assert.ok(swiped > 60, `${swiped}`);
  await run(`${list}.scrollTop = 0`);
  await wait(50);
  const [hx, hy] = await getMiddle(row("old1"));
  await touch("touchStart", [[hx, hy]]);
  await wait(360);
  assert.equal(await run(copies), 1);
  const foot = await run(`${list}.getBoundingClientRect().bottom - 6`);
  for (let step = 1; step <= 6; step++)
    await touch("touchMove", [[hx, hy + ((foot - hy) * step) / 6]]);
  await wait(800);
  const held = await run(`${list}.scrollTop`);
  assert.ok(held > 300, `${held}`);
  await touch("touchEnd", []);
  await expect(isTidy, true, "tidy");
  assert.match(await run(asked), /^old1 swept \d+$/);
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`board: nothing leaves the page at ${width}, either way round`, async () => {
    await setSize(width, 800);
    for (const name of ["board", "boardWild"]) {
      for (const dir of ["ltr", "rtl"]) {
        await run(`document.documentElement.dir = "${dir}"`);
        await show(name);
        assert.equal(
          await run(
            `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
          ),
          0,
          `${name} ${dir}`,
        );
        const wrong = await run(
          `[...document.querySelectorAll("[data-moving-item]")].filter((each) => each.checkVisibility()).flatMap((each) => {
            const box = each.getBoundingClientRect();
            return [...each.querySelectorAll("p, a, button")].filter((part) => { const own = part.getBoundingClientRect(); return own.left < box.left - 1 || own.right > box.right + 1 || own.bottom > box.bottom + 1; }).map((part) => part.textContent.slice(0, 20));
          }).join()`,
        );
        assert.equal(wrong, "", `${name} ${dir}`);
      }
    }
  });
}

test("board: nothing moves when the cards arrive but the cards", async () => {
  for (const width of [375, 1440]) {
    await setSize(width, 800);
    await show("boardLoading");
    const place = `document.querySelector("[data-moving-list], [aria-hidden].flex-col").getBoundingClientRect().top`;
    const before = await run(place);
    await run("load()");
    await expect(`!!${row("corbin")}`, true, "there");
    assert.equal(await run(place), before, `${width}`);
  }
});

test("board: 200 cards in one column, and no frame waits for the code", async () => {
  await setSize(1440, 900);
  await show("boardFull");
  await run(`(() => {
    window.took = [];
    const { requestAnimationFrame: next } = window;
    window.requestAnimationFrame = (run) => next((time) => {
      const start = performance.now();
      run(time);
      document.body.offsetHeight;
      took.push(performance.now() - start);
    });
  })()`);
  const [x, y] = await getMiddle(row("st-brides"));
  await drag(row("rudd"), [x, y], 40);
  await letGo(x, y);
  const took = await run("took.toSorted((a, b) => b - a)");
  assert.ok(took[1] < 16, took.slice(0, 5).join());
  await expect(isTidy, true, "tidy");
});
