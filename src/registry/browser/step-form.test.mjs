/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import { click, expect, openPages, press, run, send, show } from "./page.mjs";

const code = bundle(`
  import { createRoot } from "react-dom/client";
  import { StepForm } from "@/library/step-form/step-form";
  import { TextField } from "@/library/text-field/text-field";
  import { DatePicker } from "@/library/date-picker/date-picker";
  window.kept = []; window.sent = []; window.checks = []; window.looks = []; window.steps = [];
  const later = (list, read) => (...all) => { list.push(read(...all)); return new Promise((done, fail) => Object.assign(window, { done, fail })); };
  const toObject = (answers) => Object.fromEntries(answers);
  const make = (saved = {}, more = {}) => ["who", "where", "when", "extra"].map((id) => ({
    id, name: "Name " + id, heading: "Which " + id + "?",
    content: (errors) => <>
      <TextField label={id} name={id} defaultValue={saved[id] ?? ""} required={id === "who"} error={errors[id]} />
      {id === "where" && <textarea aria-label="Note" name="note" defaultValue={saved.note} />}
      {id === "when" && <DatePicker label="Day" name="day" defaultValue={saved.day ?? ""} today="2027-10-05" locale="en-GB" error={errors.day} />}
    </>,
    summary: (answers) => [{ label: "Your " + id, value: answers.get(id) }],
    ...(id === "extra" && { skip: (answers) => answers.get("who") !== "Extra" }),
    ...more[id],
  }));
  const onKeep = (answers, { step, signal }) => { window.saved = toObject(answers); window.savedStep = step; kept.push({ step, signal }); return new Promise((ok, no) => Object.assign(window, { ok, no })); };
  const base = {
    title: "A new booking", submitLabel: "Book it", done: <h2>Booked.</h2>,
    onSend: later(sent, (answers, { id }) => ({ id, ...toObject(answers) })),
    onCheck: later(checks, (id) => id), onStepChange: (id) => steps.push(id),
  };
  const full = { who: "Imogen", where: "Tarn Lane", when: "Nine", day: "2027-10-07" };
  const check = (answers, signal) => { looks.push(signal); return new Promise((yes, down) => Object.assign(window, { yes, down })); };
  const pages = {
    form: () => <StepForm {...base} steps={make()} />,
    full: () => <StepForm {...base} steps={make(full)} defaultStep="review" />,
    uncheckable: () => <StepForm {...base} onCheck={undefined} steps={make(full)} defaultStep="review" />,
    looks: () => <StepForm {...base} steps={make({ who: "Imogen" }, { who: { check, checkingText: "Looking at Imogen" } })} />,
    keeps: () => <StepForm {...base} steps={make()} onKeep={onKeep} />,
    // What an app does after a reload.
    again: () => <StepForm {...base} steps={make(window.saved)} onKeep={onKeep} defaultStep="where" />,
  };
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  window.show = (name) => { const Page = pages[name]; root.render(<Page key={name} />); };
  window.field = (name) => document.querySelector("[name=" + name + "]");
  window.at = () => [...document.querySelectorAll("[data-step]")].filter((each) => each.checkVisibility()).map((each) => each.dataset.step).join();
`);
openPages(code, ["step-form", "button", "alert", "text-field", "date-picker"]);

const settled = `new Promise((done) => setTimeout(done, 80))`;
const button = (text) =>
  `[...document.querySelectorAll("button")].find((each) => each.checkVisibility() && each.innerText.trim() === "${text}")`;
const labelled = (label) => `document.querySelector("[aria-label='${label}']")`;
const says = (text, wanted = true) =>
  expect(
    `document.body.innerText.includes(${JSON.stringify(text)})`,
    wanted,
    text,
  );
const unknown = "We don’t know if this went through.";

async function open(name) {
  await show(name);
  await expect("!!document.querySelector('h2')", true);
}
async function write(name, text) {
  await run(`field("${name}").focus()`);
  await send("Input.insertText", { text });
}
const isAt = (id) => expect("at()", id);

test("Enter goes on, the question gets the focus, and going back loses nothing", async () => {
  await open("form");
  await write("who", "Imogen");
  await press("Enter");
  await isAt("where");
  assert.equal(
    await run("document.activeElement.innerText.replace(/\\s+/g, ' ')"),
    "Step 2, Which where?",
  );
  await write("where", "Tarn Lane");
  await run("field('note').focus()");
  await press("Enter");
  await isAt("where");
  await click(button("Continue"));
  await isAt("when");
  await write("when", "Nine");
  await click(button("Back"));
  await isAt("where");
  await click(button("Back"));
  await isAt("who");
  assert.deepEqual(
    await run("['who', 'where', 'when'].map((name) => field(name).value)"),
    ["Imogen", "Tarn Lane", "Nine"],
  );
  assert.equal(await run("sent.length"), 0);
});

test("the browser's Back goes one step back, and Forward not past a change", async () => {
  await open("form");
  await write("who", "Imogen");
  await click(button("Continue"));
  await isAt("where");
  await click(button("Continue"));
  await isAt("when");
  await run("history.back()");
  await isAt("where");
  await run("history.back()");
  await isAt("who");
  await run("history.forward()");
  await isAt("where");
  await run("history.back()");
  await isAt("who");
  await run("field('who').select()");
  await send("Input.insertText", { text: "Wilf" });
  await run("history.forward()");
  await run(settled);
  assert.equal(await run("at()"), "who");
});

test("only this step is checked, and the focus goes to what is wrong", async () => {
  await open("form");
  await click(button("Continue"));
  await expect("document.activeElement === field('who')", true);
  await expect("field('who').getAttribute('aria-invalid')", "true");
  assert.equal(await run("at()"), "who");
  await write("who", "I");
  await expect("field('who').getAttribute('aria-invalid')", null);
});

test("a check that takes a while, fails or comes too late", async () => {
  await open("looks");
  await run(`{ const go = ${button("Continue")}; go.click(); go.click(); }`);
  await says("Looking at Imogen");
  assert.equal(await run("looks.length"), 1);
  await run(`down(new Error("x")); ${settled}`);
  await says("We couldn’t look at this. Try again.");
  await click(button("Continue"));
  await expect("looks.length", 2);
  // Changed in the meantime, the answer is about somebody else.
  await write("who", "x");
  assert.equal(await run("looks[1].aborted"), true);
  await run(`yes(); ${settled}`);
  assert.equal(await run("at()"), "who");
  await says("Looking at", false);
  await click(button("Continue"));
  await expect("looks.length", 3);
  await run(`yes({ who: "Nobody of that name." }); ${settled}`);
  await says("Nobody of that name.");
  await click(button("Continue"));
  await expect("looks.length", 4);
  await run(`yes(); ${settled}`);
  await isAt("where");
});

test("a step that falls away isn't shown, counted or sent", async () => {
  await open("form");
  await write("who", "Extra");
  for (const id of ["where", "when", "extra", "review"]) {
    await click(button("Continue"));
    await isAt(id);
  }
  await says("Step 5 of 5");
  await says("Not given");
  await click(labelled("Change Name who"));
  await isAt("who");
  await run("field('who').select()");
  await send("Input.insertText", { text: "Imogen" });
  await click(button("Continue"));
  await isAt("review");
  await says("Step 4 of 4");
  await click(button("Book it"));
  await expect("sent.length", 1);
  assert.equal(await run("'extra' in sent[0]"), false);
  assert.equal(await run("sent[0].who"), "Imogen");
});

test("a double press books once, and done takes its place", async () => {
  await open("full");
  await run(
    `{ const go = ${button("Book it")}; go.click(); go.click(); } ${settled}`,
  );
  assert.equal(await run("sent.length"), 1);
  await says("Booked.", false);
  assert.equal(await run(`${button("Back")}.disabled`), true);
  await run(`done(); ${settled}`);
  await says("Booked.");
  await expect("document.activeElement.innerText.trim()", "Booked.");
  assert.equal(await run("!!document.querySelector('form')"), false);
});

test("what the server finds lands on its step, and the way back is short", async () => {
  await open("full");
  await click(button("Book it"));
  await run(
    `done({ errors: { day: "Wilf is away.", where: "Not our valley." } }); ${settled}`,
  );
  await isAt("where");
  await says("Not our valley.");
  await expect("document.activeElement === field('where')", true);
  await click(button("Continue"));
  // The other one is still wrong.
  await isAt("when");
  await says("Wilf is away.");
  await click(button("Continue"));
  await isAt("review");
  await click(button("Book it"));
  await expect("sent.length", 2);
  await run(`done({ problem: "You’re signed out." }); ${settled}`);
  await says("You’re signed out.");
  await isAt("review");
  await run(`done; ${button("Book it")}.click(); ${settled}`);
  await run(
    `done({ errors: { gone: "That price has changed." } }); ${settled}`,
  );
  await says("That price has changed.");
});

test("without an answer nothing can be sent again before somebody asks", async () => {
  await open("full");
  await click(button("Book it"));
  await run(`fail(new Error("timeout")); ${settled}`);
  await says(unknown);
  assert.equal(await run(`!!${button("Book it")}`), false);
  await click(button("Check"));
  await expect("checks.length", 1);
  assert.equal(await run("checks[0] === sent[0].id"), true);
  await run(`fail(new Error("timeout")); ${settled}`);
  await says("Still no answer.");
  await click(button("Check"));
  await run(`done("failed"); ${settled}`);
  await says("It didn’t go through. Everything is still here.");
  await click(button("Book it"));
  await expect("sent.length", 2);
  assert.equal(await run("sent[0].id === sent[1].id"), true);
  await run(`fail(new Error("timeout")); ${settled}`);
  await click(button("Check"));
  await run(`done("sent"); ${settled}`);
  await says("Booked.");
});

test("without a way to ask, the new try has the same id", async () => {
  await open("uncheckable");
  await click(button("Book it"));
  await run(`fail(new Error("timeout")); ${settled}`);
  await click(button("Try again"));
  await expect("sent.length", 2);
  assert.equal(await run("sent[0].id === sent[1].id"), true);
});

test("kept is only said once it is, and a new start has it all", async () => {
  await open("keeps");
  await write("who", "Imogen");
  const asks = `(() => { const event = new Event("beforeunload", { cancelable: true }); dispatchEvent(event); return event.defaultPrevented; })()`;
  assert.equal(await run(asks), true);
  await click(button("Continue"));
  await says("Keeping your answers");
  await says("Kept.", false);
  await run(`ok(); ${settled}`);
  await says("Kept. You can finish this later.");
  assert.equal(await run(asks), false);
  await write("where", "Tarn Lane");
  await says("Kept.", false);
  assert.equal(await run(asks), true);
  await click(button("Continue"));
  await run(`no(new Error("x")); ${settled}`);
  await says("Not kept. It’s still on this page.");
  assert.equal(await run("kept.length"), 2);
  await open("again");
  await isAt("where");
  assert.deepEqual(await run("[field('who').value, field('where').value]"), [
    "Imogen",
    "Tarn Lane",
  ]);
});

test("a name that is behind is a way back, and one ahead isn't", async () => {
  await open("form");
  await write("who", "Imogen");
  await click(button("Continue"));
  await isAt("where");
  assert.equal(await run(`!!${button("Name when")}`), false);
  await click(button("Name who"));
  await isAt("who");
  // It has been passed, so one may go on from here as well.
  await click(button("Name where"));
  await isAt("where");
  await click(button("Back"));
  await isAt("who");
});
