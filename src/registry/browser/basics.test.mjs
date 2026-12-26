/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import { click, expect, openPages, run, setSize, show, wait } from "./page.mjs";

const code = bundle(`
  import Link from "next/link";
  import { useState } from "react";
  import { createRoot, hydrateRoot } from "react-dom/client";
  import { renderToString } from "react-dom/server.browser";
  import { Accordion } from "@/library/accordion/accordion";
  import { FilterBar } from "@/library/filter-bar/filter-bar";
  import { Button } from "@/library/button/button";
  import { History } from "@/library/history/history";
  import { InboxList } from "@/library/inbox-list/inbox-list";
  import { Pagination } from "@/library/pagination/pagination";
  import { SettingsForm } from "@/library/settings-form/settings-form";
  import { Table } from "@/library/table/table";
  import { Invoices } from "@/library/table/usage";
  import { Tabs } from "@/library/tabs/tabs";

  const told = (window.told = []);
  /** Something the test changes from outside, as a parent would. */
  const use = (first) => {
    const [value, setValue] = useState(first);
    window.set = setValue;
    return value;
  };
  const people = ["Ada", "Bo", "Cy"].map((name) => ({ id: name, name }));
  const invoices = people.map(({ id }) => ({ id, customer: id, due: "1 May", total: 9 }));

  const cases = {
    pages: () => {
      const page = use(2);
      return <Pagination page={page} pages={3} linkComponent={Link}
        getHref={(next) => "#" + next} onPageChange={(next) => window.set(next)} />;
    },
    settings: () => {
      const { alerts, tone } = use({ alerts: false, tone: "calm" });
      return <SettingsForm title="Account" onSave={async (_, values) => { told.push(values); }}
        groups={[{ id: "a", title: "Alerts", fields: [
          { type: "switch", name: "alerts", label: "Alerts", value: alerts },
          { name: "tone", label: "Tone", value: tone },
        ] }]} />;
    },
    table: () => {
      const rows = use(people);
      const [chosen, setChosen] = useState([]);
      window.chosen = chosen;
      return <Table label="People" rows={rows} getRowId={({ id }) => id}
        columns={[{ key: "name", header: "Name" }]} selected={chosen} onSelectedChange={setChosen}
        chosenActions={(ids) => <button onClick={() => told.push(ids)}>Write</button>} />;
    },
    twoButtons: () => {
      const [chosen, setChosen] = useState([]);
      return <Table label="People" rows={people} getRowId={({ id }) => id}
        columns={[{ key: "name", header: "Name" }]} selected={chosen} onSelectedChange={setChosen}
        chosenActions={() => <><Button size="sm" variant="ghost">Print</Button>
          <Button size="sm" variant="ghost">Collected</Button></>} />;
    },
    again: () => <History label="Notes" entries={[]} onAdd={async (text, id) => {
      told.push([text, id]);
      if (told.length === 1) throw new Error("no answer");
    }} />,
    invoices: () => <Invoices invoices={use(invoices)} onRemind={(ids) => told.push(ids)} />,
    tabs: () => <Tabs label="Parts" tabs={use(["One", "Two and more", "Three"]).map((name) =>
      ({ value: name, label: name, content: name }))} defaultValue="One" />,
    inbox: () => {
      const isRead = use({});
      return <InboxList label="Tonight" allReadText="All of it"
        onRead={() => new Promise((_, fail) => { window.fail = fail; })}
        items={["a", "b"].map((id) => ({ id, title: "Note " + id, time: "22:30", detail: "From Nell", isRead: !!isRead[id] }))} />;
    },
    filters: () => <FilterBar search={{ name: "q", label: "Search", value: use("") }}
      filters={[]} delay={50} onChange={({ q }) => told.push(q)} />,
    accordion: () => <Accordion defaultOpen={use(["one"])}
      items={["one", "two", "three"].map((value) => ({ value, title: value, content: "Text" }))} />,
  };
  const Notes = () => <History label="Notes" entries={[]} onAdd={(text) => { told.push(text); }} />;
  let root;
  window.show = (name) => {
    const Case = cases[name];
    document.body.innerHTML = "<div></div>";
    root = createRoot(document.body.firstChild);
    root.render(<Case />);
  };
  window.showEarly = () => {
    document.body.innerHTML = "<div>" + renderToString(<Notes />) + "</div>";
  };
  window.hydrate = () => { hydrateRoot(document.body.firstChild, <Notes />); };
`);

openPages(code, [
  "accordion",
  "button",
  "filter-bar",
  "history",
  "inbox-list",
  "pagination",
  "settings-form",
  "switch",
  "table",
  "tabs",
  "text-area",
  "text-field",
]);

const find = (selector) =>
  `document.querySelector(${JSON.stringify(selector)})`;
/** The first button or link that says this. */
const named = (text) =>
  `[...document.querySelectorAll("button, a, [role=link]")].find((each) =>
    (each.ariaLabel ?? each.textContent).includes("${text}"))`;
const told = `JSON.stringify(told)`;
const page = `document.body.innerText`;
const type = (text) =>
  run(`document.execCommand("insertText", false, "${text}")`);

test("pagination: the first and last page work with Next's Link", async () => {
  await show("pages");
  await click(named("Next"));
  const current = `${find("[aria-current=page]")}?.textContent`;
  await expect(current, "3", "the last page");
  await expect(`${named("Next")}?.ariaDisabled`, "true", "Next is off");
  await expect(
    `document.activeElement === ${named("Next")}`,
    true,
    "the focus stays on Next",
  );
  await run("set(1)");
  await expect(current, "1", "the first page");
  await expect(`${named("Previous")}?.ariaDisabled`, "true", "Previous is off");
});

const isOn = `${find("[role=switch]")}.ariaChecked ?? String(${find("[role=switch]")}.checked)`;

test("settings: what was saved here gives way to what is saved elsewhere", async () => {
  await show("settings");
  await click(find("[role=switch]"));
  await click(named("Save"));
  await expect(`${told}.length > 2`, true, "it saves");
  await expect(isOn, "true", "on, before the props say so");
  await run(`set({ alerts: true, tone: "calm" })`);
  await expect(isOn, "true", "on");
  await run(`set({ alerts: false, tone: "calm" })`);
  await expect(isOn, "false", "turned off elsewhere");
});

test("settings: the same when the props never held what was saved here", async () => {
  await show("settings");
  await click(find("[name=tone]"));
  await run(`${find("[name=tone]")}.select()`);
  await type("loud");
  await click(named("Save"));
  await expect(`${told}.includes("loud")`, true, "it saves");
  await run(`set({ alerts: false, tone: "soft" })`);
  await expect(`${find("[name=tone]")}.value`, "soft", "changed elsewhere");
  await run(`set({ alerts: false, tone: "calm" })`);
  await expect(`${find("[name=tone]")}.value`, "calm", "and changed back");
});

const box = (at) => `document.querySelectorAll("[type=checkbox]")[${at}]`;

test("table: a chosen row that is gone can still be let go", async () => {
  await show("table");
  const top = `document.querySelector("tbody tr").getBoundingClientRect().top`;
  const before = await run(top);
  await click(box(1));
  await expect(`${page}.includes("1 chosen")`, true, "the bar shows");
  assert.equal(await run(top), before, "no row moves");
  await run(`set((all) => all.slice(1))`);
  await expect(`document.querySelectorAll("tbody tr").length`, 2, "it is gone");
  await expect(`chosen.join()`, "Ada", "it stays chosen, as on another page");
  await click(named("Choose none"));
  await expect(`chosen.length`, 0, "nothing is chosen");
  await expect(`${page}.includes("chosen")`, false, "the bar is gone");
  assert.equal(await run(top), before, "no row moves back");
  await expect(`document.activeElement.role`, "region", "the focus");
});

test("table: its usage writes only to invoices that are still there", async () => {
  await show("invoices");
  await click(box(1));
  await click(box(2));
  await run(`set((all) => all.slice(1))`);
  await expect(`${page}.includes("1 chosen")`, true, "one is left");
  await click(named("Send a reminder"));
  await expect(told, `[["Bo"]]`, "who gets one");
});

test("table: at 320 two buttons fit beside how many are chosen", async () => {
  await setSize(320, 700);
  await show("twoButtons");
  await click(box(1));
  await expect(`Boolean(${named("Collected")})`, true, "the bar shows");
  const bar = `${named("Collected")}.parentElement`;
  assert.ok(await run(`${bar}.scrollWidth <= ${bar}.clientWidth`));
  // The whole words are still said.
  await expect(
    `${find("[role=status]")}.textContent.includes("1 chosen")`,
    true,
    "said",
  );
});

test("history: words that are sent again bring the same id", async () => {
  await show("again");
  await click("document.querySelector('textarea')");
  await type("Lamp is broken");
  await click(named("Add"));
  await expect(
    `Boolean(${named("Try again")} ?? ${named("again")})`,
    true,
    "it failed",
  );
  await click(`${named("Try again")} ?? ${named("again")}`);
  await expect("told.length", 2, "it is sent again");
  const [first, second] = JSON.parse(await run(told));
  assert.ok(first[1].length > 20);
  assert.deepEqual(second, first);
  await click("document.querySelector('textarea')");
  await type("Lamp is broken");
  await click(named("Add"));
  await expect("told.length", 3, "the same words, meant twice");
  assert.notEqual(JSON.parse(await run(told))[2][1], first[1]);
});

test("tabs: the marker follows its tab to another place", async () => {
  /** How far the marker is from the chosen tab, on both sides. */
  const away = `(() => {
    const tab = document.querySelector("[aria-selected=true]");
    const marker = tab.parentElement.querySelector(":scope > [aria-hidden]");
    const [, right, , left] = marker.style.clipPath.match(/inset\\(([^ ]+) ([^ ]+) ([^ ]+) ([^ ]+)/).slice(1).map(parseFloat);
    return Math.round(Math.abs(left - tab.offsetLeft)) +
      Math.round(Math.abs(marker.offsetWidth - right - tab.offsetLeft - tab.offsetWidth));
  })()`;
  await show("tabs");
  await expect(away, 0, "at first");
  await run(`set(["Two and more", "Three", "One"])`);
  await expect(away, 0, "in another order");
  await run(`set(["New", "Three", "One"])`);
  await expect(away, 0, "another one before it");
  await run(`document.querySelector("[data-value=New]").style.width = "200px"`);
  await expect(away, 0, "the new one grows");
});

test("inbox: a row that was saved after all is read", async () => {
  await show("inbox");
  const unread = `document.querySelectorAll("[data-unread]").length`;
  const places = `[...document.querySelectorAll("li")].map((row) => row.getBoundingClientRect().top).join()`;
  const before = await run(places);
  await click(named("Got it"));
  await expect(unread, 1, "read at once");
  await run(`fail(new Error())`);
  await expect(unread, 2, "not saved");
  await expect(`${page}.includes("Not saved")`, true, "it says so");
  assert.equal(await run(places), before, "no row moves");
  await run(`set({ a: true })`);
  await expect(unread, 1, "read, says the server");
  await expect(`${page}.includes("Not saved")`, false, "no error any more");
  assert.equal(await run(places), before, "still no row moves");
  await run(`set({})`);
  await expect(unread, 2, "marked as not read elsewhere");
});

test("filters: going back to a word that was cleared fills the field", async () => {
  await show("filters");
  const value = `${find("[name=q]")}.value`;
  await click(find("[name=q]"));
  await type("ab");
  await expect(told, `["ab"]`, "it asks");
  await run(`${find("[name=q]")}.select(); document.execCommand("delete")`);
  await expect(told, `["ab",""]`, "it asks again");
  await run(`set("ab")`);
  await expect(value, "ab", "the field after Back");
});

test("filters: a late answer doesn't take back what was typed since", async () => {
  await show("filters");
  await click(find("[name=q]"));
  await type("a");
  await expect(told, `["a"]`, "it asks");
  await type("b");
  await expect(told, `["a","ab"]`, "it asks again");
  await run(`set("a")`);
  await wait(100);
  assert.equal(await run(`${find("[name=q]")}.value`), "ab");
});

test("history: a note typed before the scripts came isn't lost", async () => {
  await run("showEarly()");
  await run(`window.posts = 0; addEventListener("submit", (event) => {
    if (!event.defaultPrevented) posts++;
    event.preventDefault();
  })`);
  await click("document.querySelector('textarea')");
  await type("Lamp is broken");
  await click(named("Add"));
  await wait(100);
  assert.equal(await run("posts"), 0, "the page isn't left");
  await run("hydrate()");
  await expect(`${named("Add")}.disabled`, false, "the button is on");
  await expect(`${find("textarea")}.value`, "Lamp is broken", "it is there");
  await click(named("Add"));
  await expect(told, `["Lamp is broken"]`, "it is sent");
});

test("accordion: the open row stays when defaultOpen changes", async () => {
  await show("accordion");
  const open = `[...document.querySelectorAll("details")].map((row) => Number(row.open)).join("")`;
  await expect(open, "100", "at first");
  await click(`document.querySelectorAll("summary")[1]`);
  await expect(open, "010", "the second one opens");
  await run(`set(["three"])`);
  await wait(100);
  assert.equal(await run(open), "010", "the one being read");
  await run(`set([])`);
  await wait(100);
  assert.equal(await run(open), "010", "and still");
});
