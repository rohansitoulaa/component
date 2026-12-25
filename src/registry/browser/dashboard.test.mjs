import assert from "node:assert/strict";
import test, { beforeEach } from "node:test";
import { bundle } from "../bundle.mjs";
import { click, expect, openPages, run, send, setSize, wait } from "./page.mjs";

/* The dashboard template: words aren't lost, and nothing is called saved that
   isn't. The answers of the server are the test's own. */

const code = bundle(
  `
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { AppFrame } from "@/templates/dashboard/install/components/app/app-frame";
  import { NewNotePage } from "@/templates/dashboard/install/components/app/note-form";
  import { NotePage } from "@/templates/dashboard/install/components/app/note-page";
  import { createExample } from "@/templates/dashboard/install/lib/data/example";
  const example = createExample();
  const answer = (name) => async (...given) => {
    (window.asked ??= []).push(name);
    await new Promise((done) => setTimeout(done, 30));
    if (window.mode === "breaks") throw new TypeError("Failed to fetch");
    if (window.mode === "fails") return { ok: false, problem: "failed" };
    return window.show === "new" ? {} : example[name](...given);
  };
  const actions = Object.fromEntries(
    ["markRead", "addAnswer", "change", "throwAway", "bringBack", "sendNote"]
      .map((name) => [name, answer(name)]));
  function Page() {
    const [, setCount] = useState(0);
    window.redraw = () => setCount((count) => count + 1);
    return window.show === "new"
      ? <NewNotePage result={example.getPeople()} />
      : <NotePage result={example.getNote("n318")} />;
  }
  window.start = (show) => {
    window.show = show;
    document.body.innerHTML = "<div></div>";
    createRoot(document.body.firstChild).render(
      <AppFrame me={example.getMe().data} counts={example.getCounts()}
        actions={actions} canThrowAway
        go={(href) => { window.wentTo = href; }}>
        <Page />
      </AppFrame>
    );
  };
`,
  {
    "next/link": `export default function Link({ onNavigate, ...props }) {
      return <a {...props} onClick={(event) => {
        props.onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        window.wentTo = props.href;
      }} />;
    }`,
    "next/navigation": `const router = {};
      export const useRouter = () => router;
      export const usePathname = () => "/notes/new";
      const search = new URLSearchParams();
      export const useSearchParams = () => search;
      export const unstable_rethrow = () => {};`,
  },
);

openPages(code, [
  "app-sidebar",
  "button",
  "confirm-dialog",
  "dialog",
  "history",
  "text-area",
  "toast",
]);
beforeEach(() => setSize(1200, 800));

const type = (text) => send("Input.insertText", { text });
const words = "The scale is off.\\nBy four grams.";
const button = (text) =>
  `[...document.querySelectorAll("button, a")].find((each) =>
    each.textContent.trim() === "${text}" && each.checkVisibility())`;
const typed = "document.querySelector('textarea').value";
const question = "document.querySelector('dialog:modal h2')?.textContent";
const toast = "document.querySelector('[data-toast]')?.textContent ?? ''";

async function write() {
  await run("start('new')");
  await expect("document.activeElement.name", "words", "the field waits");
  await type(words.replace("\\n", "\n"));
  await click("document.querySelector('input[name=kind]')");
}

for (const mode of ["fails", "breaks"]) {
  test(`words stay in the field when saving ${mode}`, async () => {
    await run(`window.mode = "${mode}"`);
    await write();
    for (const round of [1, 2]) {
      await click(button("Leave it for the morning"));
      await expect(
        "document.querySelector('main form [role=alert]').textContent",
        "That didn’t get through. It’s all still here.",
        `round ${round}`,
      );
    }
    assert.equal(await run(typed), words.replace("\\n", "\n"));
    assert.equal(
      await run("document.querySelector('input[name=kind]').checked"),
      true,
    );
    assert.equal(await run("window.wentTo ?? ''"), "");
  });
}

test("a link asks before the words go, and Back asks too", async () => {
  await write();
  await click(`document.querySelector("aside a[href='/today']")`);
  await expect(question, "Leave without saving?", "a link");
  await click(button("Keep writing"));
  await expect(question, undefined, "it closes");
  assert.equal(await run(typed), words.replace("\\n", "\n"));
  assert.equal(await run("window.wentTo ?? ''"), "");

  await run("history.back()");
  await expect(question, "Leave without saving?", "Back");
  await click(button("Keep writing"));
  await expect(question, undefined, "it closes");
  assert.equal(await run(typed), words.replace("\\n", "\n"));

  await click(`document.querySelector("aside a[href='/today']")`);
  await expect(question, "Leave without saving?", "a link again");
  // Until then a press counts as the rest of a double click.
  await wait(400);
  await click(button("Leave"));
  await expect("window.wentTo", "/today", "it leads there");
});

test("without words nothing asks", async () => {
  await run("start('new')");
  await expect("document.activeElement.name", "words", "the field waits");
  await click(`document.querySelector("aside a[href='/today']")`);
  await expect("window.wentTo", "/today", "it leads there");
});

test("fixed is only said when it was saved", async () => {
  await run(`window.mode = "fails"; start("note")`);
  await expect(`Boolean(${button("It’s fixed")})`, true, "the button");
  await click(button("It’s fixed"));
  await expect(
    `(${toast}).includes("Freezer two is still open. That didn’t get through.")`,
    true,
    "what is still so",
  );
  assert.doesNotMatch(await run("document.body.textContent"), /is fixed/);
  await expect(`Boolean(${button("It’s fixed")})`, true, "it goes back");

  await run(`window.mode = ""`);
  await click(button("Again"));
  await expect(
    `(${toast}).includes("Freezer two is fixed.")`,
    true,
    "once it was",
  );
});

test("an answer that failed keeps its words and says so", async () => {
  await run(`window.mode = "breaks"; start("note")`);
  await expect("Boolean(document.querySelector('textarea'))", true, "it");
  await click("document.querySelector('textarea')");
  await type("Rang him.");
  await click(button("Add"));
  const last = "[...document.querySelectorAll('main ol li')].at(-1).innerText";
  await expect(`${last}.includes("didn’t get through")`, true, "it says");
  assert.match(await run(last), /Rang him\./);
});
