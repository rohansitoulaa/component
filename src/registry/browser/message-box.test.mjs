/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  expect,
  openPages,
  press,
  run,
  send,
  setSize,
  show,
} from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { flushSync } from "react-dom";
  import { createRoot, hydrateRoot } from "react-dom/client";
  import { renderToString } from "react-dom/server.browser";
  import { MessageBox } from "@/library/message-box/message-box";
  window.sent = []; window.notes = []; window.checks = []; window.kept = []; window.unsettled = []; window.app = {};
  const later = (list) => (...what) => { list.push(what.length === 1 ? what[0] : what); return new Promise((done, fail) => Object.assign(window, { done, fail })); };
  function Box(props) {
    const [more, set] = useState({});
    window.set = (next) => set((all) => ({ ...all, ...next }));
    const { mount, ...rest } = { conversationId: "imogen", ...props, ...more };
    if (rest.conversationId === null) return null;
    return <MessageBox key={mount} recipientName="Imogen" onSend={later(sent)} onNote={later(notes)} onCheck={later(checks)}
      onUnsettled={(what) => unsettled.push(what)}
      defaultKept={app[rest.conversationId] && JSON.parse(app[rest.conversationId])}
      onKeep={(what, reader, id) => { kept.push(reader + ": " + (what.field?.text ?? "")); app[id] = JSON.stringify({ ...JSON.parse(app[id] ?? "{}"), [reader]: what }); }} {...rest} />;
  }
  const slow = <MessageBox conversationId="imogen" recipientName="Imogen" onSend={later(sent)} onNote={later(notes)} onUnsettled={() => {}} />;
  // The server's HTML, with nothing behind it yet.
  window.arrive = () => {
    const place = document.body.appendChild(document.createElement("div"));
    place.innerHTML = renderToString(slow);
    window.hydrate = () => { hydrateRoot(place, slow); };
  };
  window.ups = [];
  const onUpload = (file, { signal, onProgress }) => new Promise((done, fail) => ups.push({ file, signal, onProgress, done, fail }));
  const draft = { id: "d1", text: "Thursday it is." };
  const pages = {
    box: () => <Box />,
    plain: () => <Box onNote={undefined} />,
    draft: () => <Box draft={draft} onDraftClear={(id) => (window.cleared = id)} />,
    enter: () => <Box sendWith="enter" />,
    files: () => <Box onUpload={onUpload} maxFileSize={2048} accept="image/*,.pdf" maxFiles={3} />,
    limit: () => <Box maxLength={10} getLengthText={(text) => text.length + " typed"} />,
  };
  /* Any order of what people, the assistant and the server may do. */
  const out = [], asked = [];
  function Any() {
    const [{ who, mount, drafts }, set] = useState({ who: "a", mount: 0, drafts: {} });
    window.any = (next) => flushSync(() => set((all) => ({ ...all, ...next, drafts: { ...all.drafts, ...next.drafts } })));
    const go = (reader) => (message) => new Promise((done, fail) => out.push({ reader, message, done, fail }));
    return <MessageBox key={mount} conversationId={who} recipientName={who} draft={drafts[who]}
      onSend={go("customer")} onNote={go("team")} onCheck={(id) => new Promise((done, fail) => asked.push({ id, done, fail }))}
      onUnsettled={(what) => app.lost.push(what)} defaultKept={app[who] && JSON.parse(app[who])}
      onKeep={(what, reader, id) => { app[id] = JSON.stringify({ ...JSON.parse(app[id] ?? "{}"), [reader]: what }); }} />;
  }
  pages.any = () => <Any />;
  const tick = () => new Promise((done) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = done; port2.postMessage(0); });
  let mounts = 0, words = 0;
  async function sequence(seed, steps) {
    const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const pick = (list) => list[Math.floor(next() * list.length)];
    const seeButton = (label) => [...form().parentElement.querySelectorAll("button")].filter((each) => each.checkVisibility() && each.innerText.trim() === label);
    const see = () => ({ who, reader: field().name === "note" ? "team" : "customer", text: field().value, isMarked: seeButton("Clear").length > 0 });
    const put = (text) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(field(), text); field().dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" })); };
    let who = "a", count = 0;
    window.app = { lost: [] }; out.length = 0; asked.length = 0;
    const last = {}, alive = new Set(), log = [];
    any({ who, mount: ++mounts, drafts: { a: undefined, b: undefined } });
    await tick();
    const check = (is, what) => { if (!is) throw new Error(what + "\\n" + log.join("\\n") + "\\n" + JSON.stringify(see())); };
    const remember = () => { const now = see(); last[who + now.reader] = now.text; };
    const press = async (how) => {
      const before = see(), sentBefore = out.length;
      if (how === "keys") field().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true, cancelable: true }));
      else form().querySelector("[type=submit]").click();
      const now = out.slice(sentBefore), text = before.text.trim();
      check(now.length === (text ? 1 : 0), "went out " + now.length + " times");
      if (!text) return;
      count++;
      const { reader, message } = now[0];
      check(message.text === text && reader === before.reader && message.conversationId === who, "went out as " + JSON.stringify(now[0]));
      check((message.draftId !== undefined) === (before.isMarked && reader === "customer"), "the writer is wrong");
      check(before.isMarked === /robot/.test(text), "the mark is wrong");
      check(field().value === "" && see().reader === before.reader, "something came into the field");
    };
    const still = async (what) => { const before = JSON.stringify(see()); what(); await tick(); await tick(); check(JSON.stringify(see()) === before, "the field moved by itself from " + before); };
    const ops = {
      type: () => { const word = "w" + ++words + "."; alive.add(word); const text = field().value + (field().value && " ") + word; put(text); check(field().value === text, "typing"); },
      erase: () => { for (const word of field().value.match(/w\\d+\\./g) ?? []) alive.delete(word); put(""); },
      offer: () => still(() => { const id = "robot" + ++words; any({ drafts: { [who]: { id, text: id + " says hello" } } }); }),
      take: () => { const [take] = seeButton("Put it in"); if (!take) return; take.click(); return tick().then(() => check(field().value.startsWith("robot"), "not put in")); },
      swap: async () => { const all = seeButton("Put it back"); if (!all.length) return; const one = pick(all); const text = one.closest("[data-row]").querySelector("p").textContent; one.click(); await tick(); check(field().value === text, "not what stood there"); },
      drop: async () => { const all = seeButton("Throw it away"); if (!all.length) return; const row = pick(all).closest("[data-row]"); for (const word of row.querySelector("p").textContent.match(/w\\d+\\./g) ?? []) alive.delete(word); const before = field().value; [...row.querySelectorAll("button")].find((each) => each.innerText.trim() === "Throw it away").click(); await tick(); check(field().value === before, "the field moved"); },
      clear: async () => { const [clear] = seeButton("Clear"); if (!clear) return; for (const word of field().value.match(/w\\d+\\./g) ?? []) alive.delete(word); clear.click(); await tick(); check(field().value === "", "not empty"); },
      reader: async () => { const { reader } = see(); [...document.querySelectorAll("input[type=radio]")].find((each) => !each.checked).click(); await tick(); const now = see(); check(now.reader !== reader && (now.text === (last[who + now.reader] ?? "") || isOpened(now.text, last[who + now.reader])), "the other field has changed"); },
      send: () => press(pick(["keys", "button"])),
      twice: async () => { const how = pick(["keys", "button"]); await press(how); if (next() < 0.5) await tick(); await press(how); },
      settle: () => { const open = out.filter((each) => !each.over); if (!open.length) return; const one = pick(open); one.over = pick(["sent", "refused", "lost"]); return still(() => one.over === "sent" ? one.done() : one.over === "refused" ? one.done({ problem: "No." }) : one.fail(new Error("x"))); },
      ask: async () => { const all = seeButton("Check"); if (all.length) await still(() => pick(all).click()); },
      tell: () => { const open = asked.filter((each) => !each.over); if (!open.length) return; const one = pick(open); one.over = true; const how = pick(["sent", "failed", "lost"]); return still(() => { if (how === "sent") { const { message } = out.find(({ message }) => message.id === one.id); for (const word of message.text.match(/w\\d+\\./g) ?? []) alive.delete(word); } how === "lost" ? one.fail(1) : one.done(how); }); },
      move: async () => { const { reader } = see(); who = who === "a" ? "b" : "a"; any({ who }); await tick(); const now = see(); check(now.reader === reader, "another reader"); check(now.text === (last[who + reader] ?? "") || isOpened(now.text, last[who + reader]), "another text in the box"); },
      reload: async () => { any({ mount: ++mounts }); await tick(); const now = see(); check(now.text === (last[who + now.reader] ?? "") || isOpened(now.text, last[who + now.reader]), "another text after the reload"); },
    };
    // A suggestion nobody has touched may be a newer one when it opens again.
    const isOpened = (text, before) => text.startsWith("robot") && (!before || /^robot\\d+ says hello$/.test(before));
    const names = Object.keys(ops).concat("type", "type", "offer", "send", "twice", "settle", "settle");
    for (let step = 0; step < steps; step++) {
      const name = pick(names);
      log.push(name + " in " + JSON.stringify(see()));
      await ops[name]();
      remember();
      const everywhere = JSON.stringify([app, out.filter((each) => !each.over || each.over === "sent").map(({ message }) => message), field().value]);
      for (const word of alive) check(everywhere.includes(word), word + " is gone");
    }
    return count;
  }
  window.fuzz = async (from, sequences, steps) => {
    let count = 0;
    for (let seed = from; seed < from + sequences; seed++) {
      try { count += await sequence(seed * 7919, steps); } catch (error) { return { problem: "sequence " + seed + ": " + error.message, count }; }
    }
    return { count };
  };
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => { const Page = pages[name]; root.render(<Page key={name} />); };
  window.rows = () => [...form().parentElement.querySelectorAll("[data-row]")].filter((each) => each.checkVisibility()).map((each) => each.querySelector("p").textContent);
  window.draftOf = (id, text) => ({ id, text });
  window.field = () => [...document.querySelectorAll("textarea")].find((each) => each.offsetParent);
  window.form = () => field()?.closest("form");
  window.text = () => document.body.innerText;
  window.give = (...files) => {
    const data = new DataTransfer();
    for (const [name, size, type] of files) data.items.add(new File([new Uint8Array(size)], name, { type }));
    form().dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }));
  };
`);
openPages(code, ["button", "message-box"]);

const settled = `new Promise((done) => setTimeout(done, 60))`;
const button = (text) =>
  `[...document.querySelectorAll("button")].find((each) => each.offsetParent && each.innerText.trim() === "${text}")`;
const reader = (at) =>
  `document.querySelectorAll("input[type=radio]")[${at}].closest("label")`;
const type = (text) => send("Input.insertText", { text });
const value = "field().value";
const unknown = "We don’t know if this went out.";

async function enter(modifiers = 0) {
  const event = {
    key: "Enter",
    code: "Enter",
    windowsVirtualKeyCode: 13,
    modifiers,
  };
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    text: "\r",
    ...event,
  });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}
const ctrl = 2;
const shift = 8;

async function open(name) {
  await show(name);
  await expect("!!field()", true);
}
async function write(text) {
  await run("field().focus()");
  await type(text);
}
const says = (text, wanted = true) =>
  expect(`text().includes(${JSON.stringify(text)})`, wanted, text);

test("a note never goes to the customer, however it is sent", async () => {
  await open("box");
  await write("For Imogen");
  await click(reader(1));
  await expect(value, "");
  await write("He is a jackdaw");
  await enter(ctrl);
  await expect("notes.length", 1);
  assert.equal(await run("sent.length"), 0);
  assert.deepEqual(await run("Object.keys(notes[0]).sort()"), [
    "conversationId",
    "files",
    "id",
    "text",
  ]);
  // It stays with the team, so the next one can't slip out either.
  await run(`done(); ${settled}`);
  assert.equal(await run("form().querySelector('textarea').name"), "note");
  await write("Another");
  await click(button("Add the note"));
  await expect("notes.length", 2);
  await run(`done(); ${settled}`);
  await click(reader(0));
  await expect(value, "For Imogen");
  await click(button("Send to Imogen"));
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].text"), "For Imogen");
  assert.equal(await run("notes.length"), 2);
});

test("the field is named after who reads it", async () => {
  await open("box");
  const label = "field().labels[0].textContent";
  assert.equal(await run(label), "Text to Imogen");
  await click(reader(1));
  await expect(label, "Note for the team");
  await expect(
    `getComputedStyle(form().parentElement).borderTopStyle`,
    "dashed",
  );
});

test("a line break is a line break, and Ctrl and Enter sends", async () => {
  await open("box");
  await write("One");
  await enter();
  await type("two");
  assert.equal(await run(value), "One\ntwo");
  assert.equal(await run("sent.length"), 0);
  await enter(ctrl);
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].text"), "One\ntwo");
  assert.equal(await run("sent[0].draftId"), undefined);
  await expect(value, "");
  assert.equal(await run("document.activeElement === field()"), true);
});

test("with sendWith enter the two change places", async () => {
  await open("enter");
  await write("One");
  await enter(shift);
  await type("two");
  await expect(value, "One\ntwo");
  await enter();
  await expect("sent.length", 1);
  // While a word is still being put together, Enter belongs to that.
  await write("three");
  await run(
    `field().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true })); ${settled}`,
  );
  assert.equal(await run("sent.length"), 1);
});

test("two presses in a row send once", async () => {
  await open("box");
  await write("Let him.");
  await run(
    `{ const go = ${button("Send to Imogen")}; go.click(); go.click(); go.click(); } ${settled}`,
  );
  assert.equal(await run("sent.length"), 1);
  // The second half of a double click on something that has just gone.
  await type("Not yet");
  await run(
    `${button("Send to Imogen")}.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 2 })); ${settled}`,
  );
  assert.equal(await run("sent.length"), 1);
  assert.equal(await run(value), "Not yet");
});

test("nothing is sent when there is nothing in it", async () => {
  await open("box");
  await click(button("Send to Imogen"));
  await expect("document.activeElement === field()", true);
  await type("  ");
  await enter(ctrl);
  assert.equal(await run("sent.length"), 0);
});

test("a refused text waits beside the field, and never goes into it by itself", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await expect(value, "");
  await type("And bring a towel.");
  await run(`done({ problem: "The text service is down." }); ${settled}`);
  await says("Not sent. The text service is down.");
  assert.equal(await run(value), "And bring a towel.");
  assert.deepEqual(await run("rows()"), ["Let him."]);
  // They change places. Nothing is put together, and nothing is lost.
  await click(button("Put it back"));
  await expect(value, "Let him.");
  assert.deepEqual(await run("rows()"), ["And bring a towel."]);
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[1].text"), "Let him.");
  assert.equal(await run(value), "");
  assert.deepEqual(await run("rows()"), ["And bring a towel."]);
  await click(button("Throw it away"));
  await expect("rows().length", 0);
  assert.equal(await run("document.activeElement === field()"), true);
});

test("private words don't follow a refused suggestion to the customer", async () => {
  await open("box");
  await write("She is rude, ask Wilf first");
  await run(`set({ draft: draftOf("d2", "Thursday it is.") }); ${settled}`);
  await click(button("Put it in"));
  await enter(ctrl);
  await run(`done({ problem: "Down." }); ${settled}`);
  assert.equal(await run(value), "");
  await enter(ctrl);
  await enter(ctrl);
  assert.deepEqual(await run("sent.map(({ text }) => text)"), [
    "Thursday it is.",
  ]);
  assert.deepEqual(await run("rows()"), [
    "She is rude, ask Wilf first",
    "Thursday it is.",
  ]);
});

test("the same words again have the same id, and others a new one", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await run(`done({ problem: "Down." }); ${settled}`);
  await click(button("Put it back"));
  await expect(value, "Let him.");
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[0].id === sent[1].id"), true);
  await run(`done({ problem: "Down." }); ${settled}`);
  await click(button("Put it back"));
  await type("!");
  await enter(ctrl);
  await expect("sent.length", 3);
  assert.equal(await run("sent[2].id === sent[0].id"), false);
});

test("without an answer nobody says failed, and asking sends nothing", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await run(`fail(new Error("timeout")); ${settled}`);
  await says(unknown);
  await says("Let him.");
  assert.equal(await run(value), "");
  await click(button("Check"));
  await says("Asking.");
  await run(`${button("Check")}.click()`);
  assert.equal(await run("checks.length"), 1);
  assert.deepEqual(await run("checks[0]"), [
    await run("sent[0].id"),
    "customer",
  ]);
  // Still nobody: the words can be had back, with their id.
  await run(`fail(new Error("timeout")); ${settled}`);
  await says("Still no answer.");
  await click(button("Put it back"));
  await expect(value, "Let him.");
  await says(unknown, false);
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[0].id === sent[1].id"), true);
});

test("an answer that it went out leaves no words behind", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await run(`fail(new Error("timeout")); ${settled}`);
  await click(button("Check"));
  await run(`done("sent"); ${settled}`);
  await says(unknown, false);
  assert.equal(await run(value), "");
  assert.equal(await run("sent.length"), 1);
});

test("trouble with a text shows on the way to it while a note is written", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await click(reader(1));
  await run(`fail(new Error("timeout")); ${settled}`);
  await says("didn’t go");
  await click(reader(0));
  await says(unknown);
});

test("a draft is the assistant's until somebody sends it", async () => {
  await open("draft");
  await expect(value, "Thursday it is.");
  await says("The assistant wrote this. Read it before it goes.");
  assert.equal(await run("sent.length"), 0);
  await click(button("Send to Imogen"));
  await expect("sent.length", 1);
  const [{ draftId, wasChanged }] = await run("sent");
  assert.deepEqual([draftId, wasChanged], ["d1", false]);
  await says("The assistant wrote", false);
});

test("a changed draft says both, and an emptied field is somebody's own", async () => {
  await open("draft");
  await write(" Bye.");
  await says("The assistant wrote this, and you changed it.");
  await enter(ctrl);
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].wasChanged"), true);
  await run(`done(); set({ draft: draftOf("d2", "Second") }); ${settled}`);
  await says("The assistant has a suggestion.");
  await click(button("Put it in"));
  await expect(value, "Second");
  await run("field().select()");
  await run(`document.execCommand("delete"); ${settled}`);
  await expect(value, "");
  await type("Mine");
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[1].draftId"), undefined);
});

test("deleted and brought back, or cut and pasted, the words stay the assistant's", async () => {
  await open("draft");
  await run("field().focus(); field().select()");
  await run(`document.execCommand("delete"); ${settled}`);
  await says("The assistant wrote", false);
  await run(`document.execCommand("undo"); ${settled}`);
  await expect(value, "Thursday it is.");
  await says("The assistant wrote this. Read it before it goes.");
  await run("field().select()");
  await run(`document.execCommand("delete"); ${settled}`);
  await type("Hello. Thursday it is.");
  await says("The assistant wrote this, and you changed it.");
  await enter(ctrl);
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].draftId"), "d1");
});

test("a suggestion never touches what is being typed", async () => {
  await open("box");
  await write("The key is");
  await run(`set({ draft: draftOf("d2", "Thursday it is.") }); ${settled}`);
  assert.equal(await run(value), "The key is");
  await type(" under the pot");
  assert.equal(await run(value), "The key is under the pot");
  await click(button("Put it in"));
  await expect(value, "Thursday it is.");
  assert.deepEqual(await run("rows()"), ["The key is under the pot"]);
  // A second one doesn't take their place either.
  await run(`set({ draft: draftOf("d3", "Or Friday.") }); ${settled}`);
  await click(button("Put it in"));
  await expect(value, "Or Friday.");
  assert.deepEqual(await run("rows()"), [
    "The key is under the pot",
    "Thursday it is.",
  ]);
  await click(button("Clear"));
  await expect(value, "");
  await click(button("Put it back"));
  await expect(value, "The key is under the pot");
  await enter(ctrl);
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].draftId"), undefined);
});

test("a second press after a suggestion sends nothing", async () => {
  await open("box");
  await write("Mine");
  await run(`set({ draft: draftOf("d2", "Theirs") }); ${settled}`);
  await click(button("Put it in"));
  await enter(ctrl);
  await enter(ctrl);
  await run(
    `{ const go = ${button("Send to Imogen")}; go.click(); go.click(); } ${settled}`,
  );
  assert.deepEqual(await run("sent.map(({ draftId }) => draftId)"), ["d2"]);
  assert.equal(await run(value), "");
  assert.deepEqual(await run("rows()"), ["Mine"]);
});

test("a suggestion that comes later waits, also beside an empty field", async () => {
  await open("box");
  await run(`set({ draft: draftOf("d2", "Theirs") }); ${settled}`);
  assert.equal(await run(value), "");
  await says("The assistant has a suggestion.");
  await enter(ctrl);
  assert.equal(await run("sent.length"), 0);
});

/* Another customer */

const go = (id) => run(`set({ conversationId: "${id}" }); ${settled}`);

test("words for one never stand in the box of the next, also without a key", async () => {
  await open("draft");
  await write("Hello. ");
  await click(reader(1));
  await write("Pays late");
  await go("wilf");
  assert.equal(await run(value), "");
  // It stays with the team. A note isn't suddenly a text.
  assert.equal(await run("field().name"), "note");
  await write("Has a dog");
  await go("imogen");
  await expect(value, "Pays late");
  await click(reader(0));
  await expect(value, "Hello. Thursday it is.");
  await says("The assistant wrote this, and you changed it.");
  await says("has a suggestion", false);
  await click(button("Send to Imogen"));
  await expect("sent.length", 1);
  assert.deepEqual(
    await run("[sent[0].conversationId, sent[0].draftId, sent[0].wasChanged]"),
    ["imogen", "d1", true],
  );
});

test("the id for a second try outlives the box", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await run(`done({ problem: "Down." }); ${settled}`);
  await write("And this.");
  await enter(ctrl);
  await run(`fail(new Error("timeout")); ${settled}`);
  // Only what the app has kept is left.
  await run(`set({ mount: 2 }); ${settled}`);
  await says("Not sent. Down.");
  await says(unknown);
  assert.deepEqual(await run("rows()"), ["Let him.", "And this."]);
  await click(button("Check"));
  await expect("checks.length", 1);
  assert.equal(await run("checks[0][0] === sent[1].id"), true);
  await click(button("Put it back"));
  await run(`set({ mount: 3 }); ${settled}`);
  await expect(value, "Let him.");
  await click(button("Send to Imogen"));
  await expect("sent.length", 3);
  assert.equal(await run("sent[0].id === sent[2].id"), true);
});

test("the app hears of what goes wrong after the box has moved on", async () => {
  await open("box");
  await write("First");
  await enter(ctrl);
  await run("window.first = { done, fail }");
  await type("Second");
  await enter(ctrl);
  await run("window.second = { done, fail }");
  await go("wilf");
  await go("imogen");
  await write("Typed now");
  const before = await run("app.imogen");
  await run(`first.done({ problem: "Down." }); second.fail(1); ${settled}`);
  assert.equal(await run(value), "Typed now");
  assert.equal(await run("app.imogen"), before);
  assert.deepEqual(
    await run(
      "unsettled.map(({ conversationId, reader, state, reason, message }) => [conversationId, reader, state, reason, message.text, sent.some(({ id }) => id === message.id)])",
    ),
    [
      ["imogen", "customer", "failed", "Down.", "First", true],
      ["imogen", "customer", "unknown", null, "Second", true],
    ],
  );
  // Gone altogether, the same.
  await enter(ctrl);
  await run(`set({ conversationId: null }); ${settled}`);
  await run(`fail(1); ${settled}`);
  assert.equal(await run("unsettled.length"), 3);
});

/* Slow pages */

const early = (text) =>
  run(
    `{ const area = document.querySelector("textarea[name=text]"); area.focus(); area.value = ${JSON.stringify(text)}; }`,
  );

test("nobody can change the reader before the page has woken up", async () => {
  await run("arrive()");
  await run("document.querySelectorAll('input[type=radio]')[1].click()");
  assert.equal(
    await run("document.querySelectorAll('input[type=radio]')[1].checked"),
    false,
  );
  assert.equal(await run("field().labels[0].textContent"), "Text to Imogen");
  await early("On our way");
  await run(`hydrate(); ${settled}`);
  await expect(value, "On our way");
  await click(reader(1));
  await expect(value, "");
  await click(reader(0));
  await expect(value, "On our way");
});

test("chosen all the same, what was typed is a note", async () => {
  await run("arrive()");
  // A browser may put it back like this after a reload.
  await run(
    "{ const team = document.querySelectorAll('input[type=radio]')[1]; team.disabled = false; team.checked = true; }",
  );
  await early("Owes us money");
  await run(`hydrate(); ${settled}`);
  await expect("field().name", "note");
  assert.equal(await run(value), "Owes us money");
  assert.equal(await run("document.activeElement === field()"), true);
  await enter(ctrl);
  await expect("notes.length", 1);
  assert.equal(await run("sent.length"), 0);
  await click(reader(0));
  await expect(value, "");
});

test("the longest of everything stays inside at 320", async () => {
  await setSize(320, 640);
  await open("files");
  const name = "IMG_20270914_183022_HDR_portrait_edited_edited_final_v12.jpeg";
  await run(
    `give(["${name}", 900, "image/jpeg"]); ups[0].done("f"); ${settled}`,
  );
  await write(
    "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
  );
  await enter(ctrl);
  await run(
    `done({ problem: "bartholomew.fitzgerald@northwind-industries-holdings.example.com isn’t a number." }); ${settled}`,
  );
  await write("المفتاح تحت الوعاء الأزرق");
  await enter(ctrl);
  await run(`fail(1); ${settled}`);
  await run(
    `set({ recipientName: "Aleksandra Wiśniewska-Kowalczyk", draft: draftOf("d", "Yes") }); ${settled}`,
  );
  await write("J");
  for (const dir of ["ltr", "rtl"]) {
    await run(`document.documentElement.dir = "${dir}"; ${settled}`);
    assert.deepEqual(
      await run(`[...document.querySelectorAll("*")].filter((each) => {
        const { left, right, width } = each.getBoundingClientRect();
        return width > 0 && each.checkVisibility() && !each.closest(".sr-only") && (left < -0.5 || right > innerWidth + 0.5);
      }).map((each) => each.outerHTML.slice(0, 120))`),
      [],
      dir,
    );
    if (process.env.SHOT) {
      const { data } = await send("Page.captureScreenshot", {});
      writeFileSync(`${process.env.SHOT}-${dir}.png`, data, "base64");
    }
  }
  // Each thing one can press is there in full, once the list is scrolled.
  await run("document.querySelector('[data-row] button').focus()");
  await expect(
    "(() => { const { top, bottom } = document.activeElement.getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; })()",
    true,
  );
});

/* The rule: what goes out is what stood in the field at the press, and nothing
   gets into the field without a person. */

test("what goes out is what somebody saw, whatever happens in between", async () => {
  await show("any");
  let sends = 0;
  for (let seed = 1; seed <= 500; seed += 20) {
    const { problem, count } = await run(`fuzz(${seed}, 20, 40)`);
    assert.equal(problem, undefined);
    sends += count;
  }
  // Otherwise it would prove nothing.
  assert.ok(sends > 1000, `${sends} went out`);
});

test("a box that closes keeps the words", async () => {
  await open("box");
  await write("The key is");
  await run(`set({ closedText: "Imogen wants no more texts." }); ${settled}`);
  await says("Imogen wants no more texts.");
  assert.equal(await run("!!field()"), false);
  await run(`set({ closedText: undefined }); ${settled}`);
  await expect(value, "The key is");
});

test("offline, the button says when", async () => {
  await open("box");
  await run(`set({ offline: true, keepsWaiting: false }); ${settled}`);
  await says("Keep this page open.");
  await write("Later");
  await click(button("Send when online"));
  await expect("sent.length", 1);
  await click(reader(1));
  await expect(`!!${button("Add when online")}`, true);
});

test("files go ahead, and the text waits for them", async () => {
  await open("files");
  await run(`give(["grate.jpg", 900, "image/jpeg"]); ${settled}`);
  await write("Look");
  await says("Waiting for grate.jpg");
  await enter(ctrl);
  assert.equal(await run("sent.length"), 0);
  await run(`ups[0].onProgress(0.4); ${settled}`);
  await says("40%");
  await run(`ups[0].fail(new Error("x")); ${settled}`);
  await says("grate.jpg didn’t upload. Try again or take it out.");
  await click(button("Try again"));
  await run(`ups[1].done("file-1"); ${settled}`);
  await says("900 B");
  await click(button("Send to Imogen"));
  await expect("sent.length", 1);
  assert.deepEqual(await run("sent[0].files"), [
    { name: "grate.jpg", size: 900, type: "image/jpeg", result: "file-1" },
  ]);
  // Refused, the file waits with the words, and comes back with them.
  await run(`done({ problem: "Down." }); ${settled}`);
  await says("grate.jpg");
  await click(button("Put it back"));
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(
    await run("JSON.stringify(sent[0]) === JSON.stringify(sent[1])"),
    true,
  );
});

test("files that can't go are refused with the reason", async () => {
  await open("files");
  await run(`give(["big.jpg", 5000, "image/jpeg"]); ${settled}`);
  await says("big.jpg is 5 KB. 2 KB is the most.");
  await run(`give(["none.jpg", 0, "image/jpeg"]); ${settled}`);
  await says("none.jpg is empty.");
  await run(`give(["run.exe", 10, "application/x-msdownload"]); ${settled}`);
  await says("run.exe is a kind of file we can’t send.");
  await run(
    `give(...[1, 2, 3, 4].map((at) => [at + ".pdf", 10, "application/pdf"])); ${settled}`,
  );
  await says("3 files is the most.");
  assert.equal(await run("ups.length"), 3);
  await run(
    `document.querySelector("[aria-label='Take out 1.pdf']").click(); ${settled}`,
  );
  assert.equal(await run("ups[0].signal.aborted"), true);
  assert.equal(await run("document.activeElement === field()"), true);
});

test("a text that is too long can be typed, but not sent", async () => {
  await open("limit");
  await write("123456789");
  await says("9 typed");
  await type("012");
  await says("2 characters too many.");
  await enter(ctrl);
  assert.equal(await run("sent.length"), 0);
  assert.equal(await run(value), "123456789012");
});

test("it grows to eight lines, and then scrolls", async () => {
  await open("plain");
  const height = "field().offsetHeight";
  const one = await run(height);
  await write("a\nb\nc");
  const three = await run(height);
  await type("\nline".repeat(300));
  const most = await run(height);
  assert.deepEqual([three - one, most - one], [48, 168]);
  assert.equal(await run(`!!document.querySelector("input")`), false);
});

test("each stop on the way through can be reached", async () => {
  await open("draft");
  const stops = [];
  for (let step = 0; step < 4; step++) {
    await press("Tab");
    stops.push(
      await run(
        "document.activeElement.value || document.activeElement.innerText.trim()",
      ),
    );
  }
  assert.deepEqual(stops, [
    "customer",
    "Clear",
    "Thursday it is.",
    "Send to Imogen",
  ]);
});
