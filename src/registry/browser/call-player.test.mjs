/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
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
  show,
  wait,
} from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { CallPlayer } from "@/library/call-player/call-player";
  // A real sound: a tone, one byte for each of 8000 moments a second.
  const tone = (seconds) => {
    const size = seconds * 8000;
    const file = new DataView(new ArrayBuffer(44 + size));
    const write = (at, text) => [...text].forEach((each, index) => file.setUint8(at + index, each.charCodeAt(0)));
    write(0, "RIFF"); file.setUint32(4, 36 + size, true); write(8, "WAVEfmt "); file.setUint32(16, 16, true);
    file.setUint16(20, 1, true); file.setUint16(22, 1, true); file.setUint32(24, 8000, true); file.setUint32(28, 8000, true);
    file.setUint16(32, 1, true); file.setUint16(34, 8, true); write(36, "data"); file.setUint32(40, size, true);
    for (let at = 0; at < size; at++) file.setUint8(44 + at, 128 + 10 * Math.sin(at / 6));
    return URL.createObjectURL(new Blob([file.buffer], { type: "audio/wav" }));
  };
  const speakers = [{ id: "a", name: "Assistant", kind: "assistant" }, { id: "b", name: "Imogen", kind: "person" }];
  // One second each, with a second of silence in between.
  const make = (count) => Array.from({ length: count }, (_, at) => ({ id: "l" + at, start: at * 2, end: at * 2 + 1, speaker: at % 2 ? "b" : "a", text: "Line " + at + (at % 5 ? "" : " soot") }));
  window.tone = tone;
  // Nobody has said how long it is, such as one that is still being written.
  window.record = async (time) => {
    const context = new AudioContext(); await context.resume();
    const from = new OscillatorNode(context), to = new MediaStreamAudioDestinationNode(context);
    from.connect(to); from.start();
    const parts = [], recorder = new MediaRecorder(to.stream);
    recorder.ondataavailable = ({ data }) => parts.push(data);
    recorder.start(); await new Promise((done) => setTimeout(done, time));
    await new Promise((done) => { recorder.onstop = done; recorder.stop(); });
    await context.close();
    const source = new MediaSource();
    source.onsourceopen = async () => {
      const buffer = source.addSourceBuffer("audio/webm;codecs=opus");
      buffer.appendBuffer(await new Blob(parts).arrayBuffer());
      buffer.onupdateend = () => { source.duration = Infinity; };
    };
    return URL.createObjectURL(source);
  };
  window.failed = [];
  window.make = make;
  window.times = [];
  function Player(props) {
    const [more, set] = useState({});
    window.set = (next) => set((all) => ({ ...all, ...next }));
    return <CallPlayer title="Call from Imogen" speakers={speakers} onTimeChange={(time) => times.push(time)} {...props} {...more} />;
  }
  const pages = {
    short: () => <Player src={tone(6)} duration={9} lines={make(3)} />,
    long: () => <Player src={tone(120)} duration={120} lines={make(60)} />,
    link: () => <Player src={tone(20)} duration={20} lines={make(10)} defaultTime={8} />,
    wordless: () => <Player src={tone(6)} duration={6} />,
    expired: () => <Player src="data:audio/wav,gone" duration={20} lines={make(10)} defaultTime={8} onError={(at) => failed.push(at)} />,
    endless: () => <Player lines={[]} />,
    gone: () => <Player src="data:audio/wav,gone" duration={6} lines={make(3)} />,
  };
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => root.render(<div key={name}>{pages[name]()}</div>);
  window.audio = () => document.querySelector("audio");
  window.bar = () => document.querySelector("[role=slider]");
  window.spoken = () => [...document.querySelectorAll("li[aria-current]")].map((each) => each.dataset.line).join();
  window.line = (id) => document.querySelector("[data-line=" + id + "]");
`);
openPages(code, ["call-player", "search-field"]);

const settled = `new Promise((done) => setTimeout(done, 80))`;
const labelled = (label) => `document.querySelector("[aria-label='${label}']")`;
const button = (text) =>
  `[...document.querySelectorAll("button")].find((each) => each.innerText.trim() === "${text}")`;
const says = (text, wanted = true) =>
  expect(
    `document.body.innerText.includes(${JSON.stringify(text)})`,
    wanted,
    text,
  );
const valueText = "bar().getAttribute('aria-valuetext')";

async function open(name) {
  await show(name);
  await expect("!!document.querySelector('h2')", true);
}
async function key(name) {
  const event = { key: name, code: name };
  await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}

test("nothing loads before Play, then it plays, marks the line and ends", async () => {
  await open("short");
  // Chrome reads the start of a sound made on the page all the same.
  assert.equal(await run("audio().preload"), "none");
  assert.equal(await run("spoken()"), "");
  await click(labelled("Play"));
  await expect(`!!${labelled("Pause")}`, true);
  await expect("spoken()", "l0");
  // The sound knows its length better than the server.
  await says("0:06");
  // Nobody speaks from second 1 to 2.
  await expect("spoken()", "");
  await expect("spoken()", "l1");
  assert.deepEqual(await run("times.slice(0, 2)"), [1, 2]);
  await click(labelled("Pause"));
  await expect("audio().paused", true);
  await run(`audio().currentTime = 5.8; ${settled}`);
  await click(labelled("Play"));
  await expect("audio().ended", true);
  await expect(`!!${labelled("Play")}`, true);
});

test("a press on a line plays from there", async () => {
  await open("long");
  await click(labelled("Play from 0:04"));
  await expect("spoken()", "l2");
  await expect("audio().paused", false);
  assert.ok(await run("audio().currentTime >= 4 && audio().currentTime < 6"));
  // The words can be pressed as well.
  const [x, y] = await run(
    `(() => { const { left, top } = line("l5").lastElementChild.getBoundingClientRect(); return [left + 10, top + 10]; })()`,
  );
  await clickAt(x, y);
  await expect("spoken()", "l5");
});

test("marking words to copy them doesn't jump", async () => {
  await open("long");
  const [left, top] = await run(
    `(() => { const { left, top } = line("l3").lastElementChild.getBoundingClientRect(); return [left, top]; })()`,
  );
  await mouse("mousePressed", left + 1, top + 10);
  await mouse("mouseMoved", left + 45, top + 10);
  await mouse("mouseReleased", left + 45, top + 10, 0);
  assert.ok((await run("String(getSelection())")).length > 2);
  assert.equal(await run("audio().paused"), true);
});

test("the bar moves with keys and says where it is", async () => {
  await open("long");
  await run("bar().focus()");
  await key("ArrowRight");
  await expect(valueText, "0:05 of 2:00");
  await key("PageUp");
  await expect(valueText, "0:35 of 2:00");
  await key("ArrowRight");
  await expect(valueText, "0:40 of 2:00, Assistant speaking");
  await key("Home");
  await expect(valueText, "0:00 of 2:00, Assistant speaking");
  await key("End");
  await expect(valueText, "2:00 of 2:00");
  // The first press of Play goes on from where it was put.
  await key("ArrowLeft");
  await key("PageDown");
  await click(labelled("Play"));
  await expect("audio().currentTime >= 85", true);
});

test("a finger on the bar goes there, before and after it has loaded", async () => {
  await open("long");
  const [x, y, width] = await run(
    `(() => { const { x, y, width } = bar().getBoundingClientRect(); return [x, y, width]; })()`,
  );
  await clickAt(x + width / 2, y + 20);
  await says("1:00 of 2:00");
  await click(labelled("Play"));
  await expect("audio().currentTime >= 59", true);
  await clickAt(x + width / 4, y + 20);
  await expect("audio().currentTime >= 29 && audio().currentTime < 32", true);
});

test("while it plays, a focused bar doesn't talk over the call", async () => {
  await open("long");
  await click(labelled("Play from 0:04"));
  await expect(`!!${labelled("Pause")}`, true);
  await run("bar().focus()");
  await run(settled);
  const before = await run(valueText);
  await wait(1500);
  assert.equal(await run(valueText), before);
  await run("bar().blur()");
  await expect(`${valueText} === ${JSON.stringify(before)}`, false);
});

test("the lines come along until somebody scrolls", async () => {
  await open("long");
  await run("bar().focus()");
  for (let step = 0; step < 10; step++) await key("ArrowRight");
  await click(labelled("Play"));
  // Line 25 is far below. It comes into sight by itself.
  await expect(
    `(() => { const { top, bottom } = line("l25").getBoundingClientRect(); return top > 0 && bottom < innerHeight; })()`,
    true,
  );
  await wait(1100);
  await send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    x: 400,
    y: 400,
    deltaX: 0,
    deltaY: -5000,
  });
  await expect("scrollY", 0);
  await expect(`!!${button("Back to where it is")}`, true);
  await wait(2500);
  assert.equal(await run("scrollY"), 0, "it stays where the hand left it");
  await click(button("Back to where it is"));
  await expect("scrollY > 300", true);
  await expect(`!!${button("Back to where it is")}`, false);
  assert.equal(
    await run("document.activeElement.getAttribute('aria-label')"),
    "Pause",
  );
});

test("a jump to a line that is out of sight brings it into sight", async () => {
  await open("long");
  // A real key, because a browser plays nothing without one or a press.
  await run(
    `${labelled("Play from 1:20")}.focus({ preventScroll: true }); scrollTo(0, 0)`,
  );
  await press("Enter");
  await expect(
    `(() => { const { top, bottom } = line("l40").getBoundingClientRect(); return top > 100 && bottom < innerHeight; })()`,
    true,
  );
  assert.equal(await run(`!!${button("Back to where it is")}`), false);
});

test("the player stays in sight over the lines", async () => {
  await open("long");
  await run(`scrollTo(0, 1500); ${settled}`);
  const top = await run(`${labelled("Play")}.getBoundingClientRect().top`);
  assert.ok(top >= 0 && top < 40, `${top}`);
});

test("it starts where a link says", async () => {
  await open("link");
  await says("0:08 of 0:20");
  await click(labelled("Play"));
  await expect("audio().currentTime >= 8 && audio().currentTime < 11", true);
});

test("without a transcript there is still a call to hear", async () => {
  await open("wordless");
  await says("There’s no transcript of this call.");
  await click(labelled("Play"));
  await expect("audio().currentTime > 0.3", true);
  assert.equal(await run(`${valueText}.includes("speaking")`), false);
});

test("lines that are still being written join below", async () => {
  await open("short");
  await run(`set({ loading: true, lines: make(2) }); ${settled}`);
  await says("The rest is still being written down.");
  await click(labelled("Play from 0:02"));
  await expect("audio().paused", false);
  const top = await run(`line("l1").getBoundingClientRect().top`);
  await run(`set({ loading: false, lines: make(3) }); ${settled}`);
  assert.equal(await run(`line("l1").getBoundingClientRect().top`), top);
  await says("still being written", false);
  await expect("spoken()", "l2");
  assert.equal(await run("audio().paused"), false);
});

test("a recording that doesn't load says so, and can be tried again", async () => {
  await open("gone");
  await click(labelled("Play"));
  await says("The recording doesn’t load.");
  await says("Line 1");
  await expect(`!!${labelled("Play")}`, true);
  await click(button("Try again"));
  await says("The recording doesn’t load.");
});

test("a new address for the same call keeps the place", async () => {
  await open("link");
  await click(labelled("Play"));
  await expect("audio().currentTime >= 8.3", true);
  await run(`set({ src: audio().src + "#new" }); ${settled}`);
  await expect("audio().currentTime >= 8.3 && !audio().paused", true);
  // Somebody who has stopped it isn't surprised by it.
  await click(labelled("Pause"));
  await run(`set({ src: audio().src + "er" }); ${settled}`);
  await run(settled);
  assert.equal(await run("audio().paused"), true);
  await click(labelled("Play"));
  await expect("audio().currentTime >= 8.3 && !audio().paused", true);
});

test("the speed goes round, and holds from the first press", async () => {
  await open("short");
  await click(labelled("Speed, 1 times"));
  await click(labelled("Speed, 1.25 times"));
  await click(labelled("Play"));
  await expect("audio().playbackRate", 1.5);
  await click(labelled("Speed, 1.5 times"));
  await expect("audio().playbackRate", 2);
  await click(labelled("Speed, 2 times"));
  await expect("audio().playbackRate", 1);
});

test("a search counts, and Enter goes from one to the next", async () => {
  await open("long");
  await run("document.querySelector('input').focus()");
  await send("Input.insertText", { text: "SOOT" });
  await says("1 of 12");
  const found = `document.querySelector("li.outline-2")?.dataset.line`;
  await press("Enter");
  await expect(found, "l0");
  await press("Enter");
  await expect(found, "l5");
  await says("2 of 12");
  assert.equal(await run("audio().paused"), true);
  assert.equal(await run("document.activeElement.type"), "search");
  await run("document.querySelector('input').select()");
  await send("Input.insertText", { text: "owl" });
  await says("Not in this call");
});

test("the app hears that a recording has expired, and it goes on from there", async () => {
  await open("expired");
  await click(labelled("Play"));
  await expect("failed.join()", "8");
  await says("Try again");
  // The press still counts, so the new address plays by itself.
  await run(`set({ src: tone(20) }); ${settled}`);
  await expect(`!!${labelled("Pause")}`, true);
  await expect("audio().currentTime >= 8 && audio().currentTime < 10", true);
  // Broken off in the middle, the place stays as well.
  await run(`audio().currentTime = 12; ${settled}`);
  await run(`set({ src: "data:audio/wav,gone" }); ${settled}`);
  await expect("failed.length", 2);
  assert.ok(await run("failed[1] >= 12 && failed[1] < 14"));
  // One that is broken as well isn't tried for ever.
  await run(`set({ src: "data:audio/wav,gone2" }); ${settled}`);
  await run(settled);
  assert.equal(await run("failed.length"), 2);
  await run(`set({ src: tone(20) }); ${settled}`);
  assert.equal(await run("audio().paused"), true);
  await click(labelled("Play"));
  await expect("audio().currentTime >= 12", true);
});

test("a recording that doesn't say its length can be heard to the end", async () => {
  await open("endless");
  // The press lets the page make a sound.
  await clickAt(5, 5);
  await run("record(3000).then((src) => set({ src })); 0");
  await wait(3300);
  await expect("!!audio()", true);
  await click(labelled("Play"));
  // The one place that knows says that nobody does.
  await expect("String(audio().duration)", "Infinity");
  await expect("Number(bar().getAttribute('aria-valuemax')) >= 2", true);
  await run("bar().focus()");
  await key("End");
  await expect("audio().currentTime > 2", true);
  await key("Home");
  await expect("audio().currentTime < 1", true);
});
