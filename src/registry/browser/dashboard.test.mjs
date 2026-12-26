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
  import { followLinks } from "@/gallery/follow-links";
  import { createExample } from "@/templates/dashboard/install/lib/data/example";
  import { PeoplePage } from "@/templates/dashboard/install/components/app/people-page";
  import { SettingsPage } from "@/templates/dashboard/install/components/app/settings-page";
  import { WeekPage } from "@/templates/dashboard/install/components/app/week-page";
  import { NotesPage } from "@/templates/dashboard/install/components/app/notes-page";
  import { app } from "@/templates/dashboard/install/lib/app";
  import { getHas } from "@/templates/dashboard/install/lib/data/has";
  import { readQuery } from "@/templates/dashboard/install/lib/query";
  import { createChanges } from "@/templates/dashboard/install/lib/changes";
  import { toApi, toData } from "@/templates/dashboard/install/lib/data/example";
  window.app = app;
  const example = createExample({ meId: window.meId ?? "p2" });
  const changes = createChanges(toApi(example));
  const answer = (name) => async (...given) => {
    (window.asked ??= []).push(name);
    await new Promise((done) => setTimeout(done, 30));
    if (window.mode === "breaks") throw new TypeError("Failed to fetch");
    if (window.mode === "slow") await new Promise((done) => setTimeout(done, 1400));
    if (window.mode === "fails") return { ok: false, problem: "failed" };
    if (window.mode === "out") return { ok: false, problem: "signed-out" };
    return window.show === "new" ? {} : changes[name](...given);
  };
  const actions = Object.fromEntries(
    ["findNotes", "markRead", "addAnswer", "change", "throwAway", "bringBack", "sendNote",
      "deleteThrownAway", "saveSettings", "invite"]
      .map((name) => [name, answer(name)]));
  function Page() {
    const [, setCount] = useState(0);
    window.redraw = () => setCount((count) => count + 1);
    if (window.show === "people") return <PeoplePage result={example.getPeople()} />;
    if (window.show === "settings") return <SettingsPage result={example.getSettings()} />;
    if (window.show === "week") return <WeekPage result={example.getWeek()} />;
    if (window.show === "notes") return <NotesPage result={example.getNotes(readQuery({}))} />;
    return window.show === "new"
      ? <NewNotePage result={example.getPeople()} />
      : <NotePage result={example.getNote("n318")} />;
  }
  // As in the gallery, where its own listener sends every link on.
  window.startInGallery = () => {
    window.showBase = "/site/dashboard";
    // This page has no address of its own.
    document.head.append(Object.assign(document.createElement("base"), { href: "http://localhost/" }));
    followLinks(window.showBase, (href) => { (window.went ??= []).push(href); },
      new AbortController().signal);
    window.start("new");
  };
  window.setOffline = (isOffline) => { window.isOffline = isOffline; window.draw(); };
  window.start = (show) => {
    window.show = show;
    document.body.innerHTML = "<div></div>";
    const root = createRoot(document.body.firstChild);
    window.draw = () => root.render(
      <AppFrame me={example.getMe().data} counts={example.getCounts()}
        actions={actions} has={getHas(toData(toApi(example)))} base={window.showBase}
        isOnline={window.isOffline ? false : undefined}
        go={(href) => { window.wentTo = href; }}>
        <Page />
      </AppFrame>
    );
    window.draw();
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
const item = (text) =>
  `[...document.querySelectorAll("[role=menuitem]")].find((each) =>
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

const said = {
  fails: "That didn’t get through. It’s all still here.",
  // It was on its way, so it may be there.
  breaks:
    "No answer came. It may have been saved, so look in All notes before you send it again.",
};
for (const mode of ["fails", "breaks"]) {
  test(`words stay in the field when saving ${mode}`, async () => {
    await run(`window.mode = "${mode}"`);
    await write();
    for (const round of [1, 2]) {
      await click(button("Leave it for the morning"));
      await expect(
        "document.querySelector('main form [role=alert]').textContent",
        said[mode],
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
  await expect(`${last}.includes("No answer came.")`, true, "it says");
  assert.match(await run(last), /Rang him\./);
});

test("in the gallery a link asks too, and the other links still lead on", async () => {
  await run("startInGallery()");
  await expect("document.activeElement.name", "words", "the field waits");
  const link = `document.querySelector("aside a[href$='/today']")`;
  await click(link);
  await expect(
    "JSON.stringify(window.went)",
    '["/site/dashboard/today"]',
    "it",
  );
  await click("document.querySelector('textarea')");
  await type("Rang him.");
  await click(link);
  await expect(question, "Leave without saving?", "a link");
  assert.equal(await run("window.went.length"), 1);
});

/** Draws all of it again with another connection. */
const setOffline = (isOffline) => run(`window.setOffline(${isOffline})`);

test("without a connection a change waits, and goes when it is back", async () => {
  await run("window.meId = 'p2'; start('note')");
  await expect("window.asked?.join()", "markRead", "it is read");
  await setOffline(true);
  await expect(
    "[...document.querySelectorAll('main [role=status]')].map((each) => each.textContent).join('')",
    "No connection. You can read what’s here. What you write waits until it’s back.",
    "the line",
  );
  await click(button("It’s fixed"));
  await wait(150);
  assert.equal(
    await run("window.asked?.join()"),
    "markRead",
    "nothing was sent",
  );
  await expect(`Boolean(${button("Not fixed yet")})`, true, "it shows at once");
  await setOffline(false);
  await expect("window.asked?.join()", "markRead,change", "it was sent once");
});

test("nothing is thrown away without a connection", async () => {
  await run("start('note')");
  await setOffline(true);
  await click("document.querySelector('[aria-label=More]')");
  await expect(`Boolean(${item("Throw away")})`, true, "the menu");
  await click(item("Throw away"));
  await expect(
    `(${toast}).includes("There’s no connection.")`,
    true,
    "it says why",
  );
  await setOffline(false);
  await wait(100);
  assert.equal(await run("window.asked?.includes('throwAway')"), false);
});

test("words that wait for the connection are sent after it", async () => {
  await write();
  await setOffline(true);
  await click(button("Leave it for the morning"));
  await wait(150);
  assert.equal(await run("window.asked?.length ?? 0"), 0);
  assert.equal(await run(typed), words.replace("\\n", "\n"));
  await setOffline(false);
  await expect("window.asked?.join()", "sendNote", "it was sent");
});

test("signed out meanwhile, a window says so and the words stay", async () => {
  await run("window.mode = 'out'");
  await write();
  await click(button("Leave it for the morning"));
  await expect(question, "You’ve been signed out.", "it says so");
  await send("Input.dispatchKeyEvent", {
    type: "rawKeyDown",
    key: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await wait(300);
  assert.equal(await run(question), "You’ve been signed out.", "it stays");
  assert.deepEqual(
    await run(`(() => { const link = ${button("Sign in")};
      return [link.getAttribute("href"), link.target]; })()`),
    ["/sign-in", "_blank"],
  );
  await click(button("I’m back in"));
  await expect(question, undefined, "it closes");
  assert.equal(await run(typed), words.replace("\\n", "\n"));
});

test("saving that takes long says so, and stops saying it", async () => {
  await run("start('note')");
  await expect("window.asked?.join()", "markRead", "it is read");
  await run("window.mode = 'slow'");
  await click(button("It’s fixed"));
  await wait(300);
  assert.equal(await run(toast), "", "not in the first second");
  await expect(`(${toast}).includes("Saving")`, true, "after it");
  await expect(`(${toast}).includes("Freezer two is fixed")`, true, "saved");
});

test("settings that aren't saved ask before they go", async () => {
  await run("start('settings')");
  const name = "document.querySelector('input[name=name]')";
  await expect(`${name}?.value`, "Marcus Bell", "the settings");
  await click(name);
  await type("a");
  await click(`document.querySelector("aside a[href='/today']")`);
  await expect(question, "Leave without saving?", "it asks");
  await click(button("Keep writing"));
  await expect(question, undefined, "it closes");
  await click(button("Save"));
  await expect("window.asked?.join()", "saveSettings", "it was sent");
  await expect(
    "document.querySelector('form').textContent.includes('Saved')",
    true,
    "it says so",
  );
  await click(`document.querySelector("aside a[href='/today']")`);
  await expect("window.wentTo", "/today", "nothing asks any more");
});

test("the week before is a link, and the figures wait for it", async () => {
  await run("start('week')");
  await expect(`Boolean(${button("Week before")})`, true, "the week");
  assert.equal(await run(`Boolean(${button("Week after")})`), false);
  await click(button("Week before"));
  await expect("window.wentTo", "/week?week=2027-05-31", "it leads there");
});

test("on a phone everybody but you can be rung from the list", async () => {
  await run("start('people')");
  const list = "[...document.querySelectorAll('main ul[aria-label] > li')]";
  await expect(`${list}.length`, 5, "a row for each");
  const rings = JSON.parse(
    await run(
      `JSON.stringify(${list}.flatMap((row) => [...row.querySelectorAll("a[href^='tel:']")].map((a) => a.textContent)))`,
    ),
  );
  assert.equal(rings.length, 4);
  for (const name of rings) assert.match(name, /^Ring .+, \(503\) 555-01\d\d$/);
});

test("a search for people stays out of the address", async () => {
  await run("start('people')");
  await click("document.querySelector('main input[type=search]')");
  await type("repairs");
  const rows = "document.querySelectorAll('main tbody tr').length";
  await expect(rows, 1, "what they do");
  await type(" nobody");
  await expect(`Boolean(${button("Show all 5")})`, true, "none");
  await click(button("Show all 5"));
  await expect(rows, 5, "all of them");
  assert.equal(await run("location.href.includes('repairs')"), false);
});

test("two quick taps on the button are one step", async () => {
  await run("start('note')");
  await expect("window.asked?.join()", "markRead", "it is read");
  const twice = (selector) =>
    run(`{ ${selector}.click();
    setTimeout(() => ${button("Not fixed yet")}.click(), 120); }`);
  await twice(button("It’s fixed"));
  await expect(`(${toast}).includes("Freezer two is fixed.")`, true, "one");
  // As the page does after a change.
  await run("redraw()");
  await wait(300);
  assert.equal(await run("window.asked.join()"), "markRead,change");
  assert.ok(await run(`Boolean(${button("Not fixed yet")})`), "it stays fixed");
  // A tap that is meant goes through.
  await wait(500);
  await click(button("Not fixed yet"));
  await expect(`Boolean(${button("It’s fixed")})`, true, "back again");
  await expect("window.asked.join()", "markRead,change,change", "sent");
});

test("without an answer nothing is said to be undone", async () => {
  await run("start('note')");
  await expect("window.asked?.join()", "markRead", "it is read");
  await run("window.mode = 'breaks'");
  await click(button("It’s fixed"));
  await expect(
    `(${toast}).includes("No answer came.") && (${toast}).includes("Look before you do it again.")`,
    true,
    "it says so",
  );
  assert.doesNotMatch(await run(toast), /still open|Again$/);
});

test("on a phone a message is nowhere near the buttons", async () => {
  await setSize(375, 667);
  await run("start('note')");
  await expect("window.asked?.join()", "markRead", "it is read");
  await click(button("It’s fixed"));
  await expect(`(${toast}).includes("Freezer two is fixed.")`, true, "it");
  await wait(400);
  const bottom = await run(
    "document.querySelector('[data-toast]').getBoundingClientRect().bottom",
  );
  assert.ok(bottom < 200, `it ends at ${bottom}`);
});

test("the search in the bar works without the address, too", async () => {
  await run("app.searchInAddress = false; start('notes')");
  await expect("Boolean(document.querySelector('main tbody tr'))", true, "it");
  await run(`[...document.querySelectorAll("header button")].find((each) =>
    /Search notes/.test(each.textContent + each.ariaLabel)).click()`);
  await expect(
    "document.activeElement.getAttribute('role')",
    "combobox",
    "it opens",
  );
  await type("mixer");
  await click(`[...document.querySelectorAll("[role=option]")].find((each) =>
    /Search all notes/.test(each.textContent))`);
  await expect("window.asked?.includes('findNotes')", true, "it is asked");
  await expect("window.wentTo", "/notes", "without the words");
  await expect(
    "document.querySelector('main tbody')?.textContent.includes('mixer') && !document.querySelector('main tbody').textContent.includes('knives')",
    true,
    "what was found",
  );
  assert.equal(await run("location.href.includes('mixer')"), false);
});

test("every field has a name or an id", async () => {
  for (const show of ["notes", "note", "new", "people", "settings"]) {
    await run(`start('${show}')`);
    await expect("Boolean(document.querySelector('main h1'))", true, show);
    await wait(100);
    assert.equal(
      await run(
        "[...document.querySelectorAll('input, select, textarea')].filter((each) => !each.id && !each.name).map((each) => each.outerHTML).join()",
      ),
      "",
      show,
    );
  }
});
