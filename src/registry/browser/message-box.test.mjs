/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import { click, expect, openPages, press, run, send, show } from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { MessageBox } from "@/library/message-box/message-box";
  window.sent = []; window.notes = []; window.checks = []; window.kept = [];
  const later = (list) => (...what) => { list.push(what.length === 1 ? what[0] : what); return new Promise((done, fail) => Object.assign(window, { done, fail })); };
  function Box(props) {
    const [more, set] = useState({});
    window.set = (next) => set((all) => ({ ...all, ...next }));
    return <MessageBox recipientName="Imogen" onSend={later(sent)} onNote={later(notes)} onCheck={later(checks)}
      onTextChange={(text, reader) => kept.push(reader + ": " + text)} {...props} {...more} />;
  }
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
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => { const Page = pages[name]; root.render(<Page key={name} />); };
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
});

test("nothing is sent when there is nothing in it", async () => {
  await open("box");
  await click(button("Send to Imogen"));
  await expect("document.activeElement === field()", true);
  await type("  ");
  await enter(ctrl);
  assert.equal(await run("sent.length"), 0);
});

test("a refused text comes back, before what was typed since", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await expect(value, "");
  await type("And bring a towel.");
  await run(`done({ problem: "The text service is down." }); ${settled}`);
  await expect(value, "Let him.\nAnd bring a towel.");
  await says("Not sent. The text service is down.");
  assert.equal(
    await run("kept.at(-1)"),
    "customer: Let him.\nAnd bring a towel.",
  );
});

test("the same words again have the same id, and others a new one", async () => {
  await open("box");
  await write("Let him.");
  await enter(ctrl);
  await run(`done({ problem: "Down." }); ${settled}`);
  await expect(value, "Let him.");
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[0].id === sent[1].id"), true);
  await run(`done({ problem: "Down." }); ${settled}`);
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
  await click(button("Put it back in the field"));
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
  await type("");
  await run(`document.execCommand("delete"); ${settled}`);
  await expect(value, "");
  await type("Mine");
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[1].draftId"), undefined);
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
  await says("What you typed is still here.");
  await click(button("Clear"));
  await expect(value, "The key is under the pot");
  await says("The assistant", false);
});

test("what was set aside comes back once the draft is sent", async () => {
  await open("box");
  await write("Mine");
  await run(`set({ draft: draftOf("d2", "Theirs") }); ${settled}`);
  await click(button("Put it in"));
  await enter(ctrl);
  await expect("sent.length", 1);
  assert.equal(await run("sent[0].draftId"), "d2");
  await expect(value, "Mine");
  await enter(ctrl);
  await expect("sent.length", 2);
  assert.equal(await run("sent[1].draftId"), undefined);
});

test("in an empty field with somebody in it, a suggestion waits", async () => {
  await open("box");
  await run("field().focus()");
  await run(`set({ draft: draftOf("d2", "Theirs") }); ${settled}`);
  assert.equal(await run(value), "");
  await says("The assistant has a suggestion.");
  await run("field().blur()");
  await run(`set({ draft: draftOf("d3", "Newer") }); ${settled}`);
  await expect(value, "Newer");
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
  // Refused, the file comes back with the words.
  await run(`done({ problem: "Down." }); ${settled}`);
  await says("grate.jpg");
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
