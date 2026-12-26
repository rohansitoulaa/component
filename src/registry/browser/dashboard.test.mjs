import assert from "node:assert/strict";
import test, { beforeEach } from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  clickAt,
  expect,
  getMiddle,
  openPages,
  press,
  run,
  send,
  setSize,
  wait,
} from "./page.mjs";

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
  import { TodayPage } from "@/templates/dashboard/install/components/app/today-page";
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
  window.example = example;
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
    ["find", "findNotes", "markRead", "addAnswer", "change", "throwAway", "bringBack", "sendNote",
      "deleteThrownAway", "saveSettings", "invite"]
      .map((name) => [name, answer(name)]));
  function Page() {
    const [, setCount] = useState(0);
    window.redraw = () => setCount((count) => count + 1);
    if (window.show === "today") return <TodayPage result={example.getToday()} />;
    if (window.show === "many") return <PeoplePage result={window.many} />;
    if (window.show === "people") return <PeoplePage result={example.getPeople()} />;
    if (window.show === "settings") return <SettingsPage result={example.getSettings()} />;
    if (window.show === "week") return <WeekPage result={example.getWeek()} />;
    if (window.show === "notes") return <NotesPage result={example.getNotes(readQuery(window.search ?? {}))} />;
    if (window.neverRead) {
      const { data } = example.getNote("n318");
      delete data.note.readAt;
      return <NotePage result={{ ok: true, data }} />;
    }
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
        // New ones each time, as they come from the server.
        actions={{ ...actions }} has={getHas(toData(toApi(example)))} base={window.showBase}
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
  "bottom-bar",
  "button",
  "confirm-dialog",
  "dialog",
  "drawer",
  "history",
  "inbox-list",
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

/** Something turns as long as it waits, so it is never quite still. */
const clickWhileBusy = async (element) =>
  clickAt(...(await getMiddle(element)));
async function pressWithControl(key) {
  const event = {
    key,
    code: `Key${key.toUpperCase()}`,
    windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0),
    modifiers: 2,
  };
  await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}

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
  // The page has a field of its own, so the bar has no second one.
  assert.equal(
    await run(`[...document.querySelectorAll("header button")].some((each) =>
      /Search notes/.test(each.textContent + each.ariaLabel))`),
    false,
  );
  await pressWithControl("k");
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

/* What a review of 2.0.0 found. */

const asked = (name) =>
  `(window.asked ?? []).filter((each) => each === "${name}").length`;

test("a note that never says it was read is only marked once", async () => {
  await run("window.neverRead = true; start('note')");
  await expect(asked("markRead"), 1, "it is read");
  for (let round = 0; round < 5; round++) {
    await run("window.draw()");
    await wait(60);
  }
  assert.equal(await run(asked("markRead")), 1);
});

test("what was found goes when the list is another one", async () => {
  await run("app.searchInAddress = false; start('notes')");
  const rows = "document.querySelector('main tbody')?.textContent ?? ''";
  await click("document.querySelector('main input[type=search]')");
  await type("mixer");
  const found = `(${rows}).includes("mixer") && !(${rows}).includes("knives")`;
  await expect(found, true, "what was found");
  // The same list again, such as after a change: it is asked for again.
  const before = await run(asked("findNotes"));
  await run("window.draw()");
  await expect(`${asked("findNotes")} > ${before}`, true, "asked again");
  assert.equal(await run(found), true, "and it stays");
  // On to the open ones, and back.
  await run("window.search = { status: 'done' }; window.draw()");
  await wait(150);
  assert.equal(await run(`(${rows}).includes("Freezer two is")`), false);
  assert.ok(await run(`!(${found})`), "the rows of the other list");
  await run("window.search = {}; window.draw()");
  await expect(`(${rows}).includes("knives")`, true, "all of them again");
  assert.equal(
    await run("document.querySelector('main input[type=search]').value"),
    "",
  );
});

const change = async () => {
  await click("document.querySelector('[aria-label=More]')");
  await click(item("Change the words"));
  await expect(
    "Boolean(document.querySelector('dialog:modal textarea'))",
    true,
  );
};
const inDialog = "document.querySelector('dialog:modal textarea')";
const said318 = `(({ title, text }) => title + " " + text)(example.getNote("n318").data.note)`;

test("a draft never writes over what a colleague has written since", async () => {
  await run("start('note')");
  await expect(asked("markRead"), 1, "it is read");
  await change();
  await click(inDialog);
  await type("Mine. ");
  await click(button("Cancel"));
  await expect(
    "Boolean(document.querySelector('dialog:modal'))",
    false,
    "it closes",
  );
  const theirs = `example.change("n318", { words: "Theirs.\\nIt is off.",
    from: { words: (({ title, text }) => title + "\\n" + text)(example.getNote("n318").data.note) } })`;
  assert.equal(await run(`${theirs}.ok`), true);
  // The page doesn't know yet. The server does.
  await run("window.asked = []");
  await change();
  assert.match(await run(`${inDialog}.value`), /Mine\. /);
  await click(button("Save"));
  await expect(asked("change"), 1, "it was sent");
  await wait(80);
  assert.equal(
    await run(said318),
    "Theirs. It is off.",
    "nothing was written over",
  );
  // As the page does after "moved".
  await run("window.draw()");
  await expect(
    "document.querySelector('dialog:modal').innerText.includes('It is off.')",
    true,
    "what is there now",
  );
  assert.match(await run(`${inDialog}.value`), /Mine\. /, "and the draft");
  // Until then a press was meant for "Save".
  await wait(650);
  await click(button("Put mine there"));
  await expect(
    "Boolean(document.querySelector('dialog:modal'))",
    false,
    "saved",
  );
  assert.match(await run(said318), /Mine\./);
});

test("without a connection saving can be called off", async () => {
  await run("start('note')");
  await expect(asked("markRead"), 1, "it is read");
  await change();
  await click(inDialog);
  await type("Mine. ");
  await setOffline(true);
  await click(button("Save"));
  await wait(100);
  await clickWhileBusy(button("Cancel"));
  await expect(
    "Boolean(document.querySelector('dialog:modal'))",
    false,
    "it closes",
  );
  await setOffline(false);
  await wait(200);
  assert.equal(await run(asked("change")), 0, "nothing is sent any more");
  await change();
  assert.match(await run(`${inDialog}.value`), /Mine\. /, "the draft is kept");
});

test("a note that was left behind isn't sent when the connection is back", async () => {
  await write();
  await setOffline(true);
  await click(button("Leave it for the morning"));
  await wait(100);
  await clickWhileBusy(`document.querySelector("aside a[href='/today']")`);
  await expect(question, "Leave without saving?", "it asks");
  await wait(400);
  await clickWhileBusy(button("Leave"));
  await expect("window.wentTo", "/today", "it leads there");
  await setOffline(false);
  await wait(250);
  assert.equal(await run(asked("sendNote")), 0);
});

test("a row never says more than is known about saving it", async () => {
  await run("window.mode = 'breaks'; start('today')");
  await click(button("Got it"));
  const row = "document.querySelector('main section li')";
  await expect(
    `${row}.innerText.includes("No answer came. It may have been saved.")`,
    true,
    "it may have been",
  );
  assert.doesNotMatch(await run(`${row}.innerText`), /Not saved/);
  await run("window.mode = 'fails'");
  await click(button("Got it"));
  await expect(
    `${row}.innerText.includes("Not saved. Try again.")`,
    true,
    "it",
  );
});

test("five thousand people don't make the search slow", async () => {
  await run(`window.many = { ok: true, data: Array.from({ length: 5000 }, (_, index) => ({
    id: "p" + index, name: "Person " + String(index).padStart(4, "0"), role: "member", does: "Nights" })) };
    start('many')`);
  const rows = "document.querySelectorAll('main tbody tr').length";
  await expect(rows, 100, "the first of them");
  await run(`${button("Show 100 more")}.scrollIntoView()`);
  await click(button("Show 100 more"));
  await run("scrollTo(0, 0)");
  await expect(rows, 200, "more");
  await click("document.querySelector('main input[type=search]')");
  await type("4999");
  await expect(rows, 1, "also one that wasn't there");
});

/* The first page says what to do, not only what to read. */

const letter = async (key) => {
  const event = {
    key,
    code: `Key${key.toUpperCase()}`,
    windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0),
  };
  await send("Input.dispatchKeyEvent", {
    type: "keyDown",
    text: key,
    ...event,
  });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
};
const part = (title) =>
  `[...document.querySelectorAll("main section")].find((each) =>
    each.querySelector("h2")?.textContent === "${title}")`;
const heading = "document.querySelector('main h1, h1').textContent";

test("what is yours to do stays where it is when it is done, and Undo brings it back", async () => {
  await run("window.meId = undefined; start('today')");
  const yours = part("Yours to do");
  await expect(`Boolean(${yours})`, true, "it is there");
  const count = await run(`${yours}.querySelectorAll("li").length`);
  assert.ok(count > 0);
  const first = `${yours}.querySelector("li")`;
  const title = await run(`${first}.querySelector("a").textContent`);
  await run(`${yours}.scrollIntoView()`);
  await click(`${first}.querySelector("button")`);
  await expect(asked("change"), 1, "it is sent");
  await expect(
    `Boolean(${first}.querySelector("button"))`,
    false,
    "it is done",
  );
  await run("window.draw()");
  await wait(50);
  assert.equal(await run(`${yours}.querySelectorAll("li").length`), count);
  assert.equal(await run(`${first}.querySelector("a").textContent`), title);
  assert.equal(
    await run(`${first} === document.activeElement`),
    true,
    "the focus stays on the row",
  );
  await click(button("Undo"));
  await expect(asked("change"), 2, "back again");
  await expect(`Boolean(${first}.querySelector("button"))`, true, "it is open");
});

test("what isn't saved goes back, and two quick taps are one step", async () => {
  await run("window.mode = 'fails'; start('today')");
  const first = `${part("Yours to do")}.querySelector("li")`;
  await expect(
    `Boolean(${first}?.querySelector("button"))`,
    true,
    "it is there",
  );
  await run(`${first}.scrollIntoView()`);
  const label = await run(`${first}.querySelector("button").textContent`);
  await click(`${first}.querySelector("button")`);
  await expect(`(${toast}).includes("still")`, true, "it says so");
  await expect(`${first}.querySelector("button")?.textContent`, label, "back");
});

test("the title counts what is read and what is still to do", async () => {
  await run("start('today')");
  await expect(`/you haven’t read/.test(${heading})`, true, "not read yet");
  const left = await run(
    `${part("Yours to do")}.querySelectorAll("li button").length`,
  );
  await run(`example.markRead(example.getToday().data.notes.map(({ id }) => id));
    window.draw(); 0`);
  const inWords = ["no", "One", "Two", "Three", "Four"][left];
  await expect(heading, `All read. ${inWords} still to do.`, "all read");
});

test("J, K, E and Enter go through the night, and only from inside it", async () => {
  await run("start('today')");
  const rows = "[...document.querySelectorAll('main section ul > li')]";
  await expect(`${rows}.length > 3`, true, "it is there");
  const at = `${rows}.findIndex((row) => row.contains(document.activeElement))`;
  await letter("e");
  await letter("j");
  await wait(60);
  assert.equal(await run(asked("markRead")), 0, "nothing from outside");
  assert.equal(await run(at), -1);

  await run(`${rows}[0].querySelector("a").focus()`);
  await letter("j");
  await letter("j");
  assert.equal(await run(at), 2);
  await letter("k");
  assert.equal(await run(at), 1);
  await letter("e");
  await expect(asked("markRead"), 1, "got it");
  assert.equal(await run(at), 2, "and on to the next one");
  assert.equal(await run("document.getAnimations().length"), 0, "at once");
  await press("Enter");
  await expect("/^\\/notes\\/n/.test(window.wentTo ?? '')", true, "it opens");
});

test("Ctrl K finds notes and people, and an old answer never wins", async () => {
  await run("start('today')");
  await expect(asked("markRead"), 0, "nothing yet");
  await expect(
    "Boolean(document.querySelector('main h1'))",
    true,
    "it is there",
  );
  await wait(100);
  await pressWithControl("k");
  await expect("document.activeElement.role", "combobox", "it opens");
  const options =
    "[...document.querySelectorAll('[role=option]')].map((each) => each.textContent).join('|')";
  assert.match(await run(options), /^Leave a note/);
  await type("free");
  await expect(`/Freezer two/.test(${options})`, true, "notes");
  assert.equal(await run(asked("find")), 1, "once, not for each letter");
  // The first answer takes long, and the next one is there before it.
  await run("window.mode = 'slow'");
  await type("zer");
  await wait(260);
  await run("window.mode = ''; document.activeElement.select()");
  await type("marchet");
  await expect(`/Odile Marchetti/.test(${options})`, true, "people");
  await wait(1400);
  assert.doesNotMatch(await run(options), /Freezer/);
  assert.equal(await run("location.href.includes('marchet')"), false);
});

test("on a phone the pages are at the bottom, and gone while somebody types", async () => {
  await setSize(375, 700);
  await run("start('new')");
  const bar =
    "[...document.querySelectorAll('nav')].find((each) => getComputedStyle(each).position === 'fixed')";
  await expect(`Boolean(${bar})`, true, "it is there");
  await expect("document.activeElement.name", "words", "the field waits");
  await expect(
    `${bar}.checkVisibility({ visibilityProperty: true })`,
    false,
    "gone",
  );
  await run("document.activeElement.blur()");
  await expect(
    `${bar}.checkVisibility({ visibilityProperty: true })`,
    true,
    "back",
  );
  const labels = await run(
    `[...${bar}.querySelector("ul").children].map((each) => each.innerText.trim().split("\\n").at(-1))`,
  );
  assert.equal(labels.length, 5);
  assert.ok(labels.includes("Leave a note"));
  await click(`${bar}.querySelector("button")`);
  const other = "document.querySelector(\"dialog:modal a[href='/people']\")";
  await click(other);
  await expect("window.wentTo", "/people", "one of the others");
});
