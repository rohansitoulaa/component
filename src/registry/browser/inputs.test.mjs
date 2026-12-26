/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../bundle.mjs";
import {
  click,
  expect,
  openPages,
  run,
  send,
  settle,
  show,
  wait,
} from "./page.mjs";

const code = bundle(`
  import { useRef, useState } from "react";
  import { createRoot, hydrateRoot } from "react-dom/client";
  import { renderToString } from "react-dom/server.browser";
  import { Combobox } from "@/library/combobox/combobox";
  import { DatePicker } from "@/library/date-picker/date-picker";
  import { Rating } from "@/library/rating/rating";
  import { TimePicker } from "@/library/time-picker/time-picker";

  const told = (window.told = []);
  const tell = (...values) => told.push(values);
  const names = ["Aber", "Bree", "São Tomé", "Saltreath", "Salthouse"];
  const towns = names.map((label) => ({ value: label.toLowerCase(), label }));
  const many = Array.from({ length: 2000 }, (_, index) =>
    ({ value: "v" + index, label: "Customer " + index }));
  window.asked = {};
  const ask = (query) => new Promise((resolve, reject) => {
    window.asked[query] = {
      resolve: (...labels) => resolve(labels.map((label) => ({ value: label, label }))),
      reject,
    };
  });

  const cases = {
    date: () => <DatePicker label="Day" name="day" locale="en-GB" today="2027-06-08"
      min="2027-06-08" max="2028-05-31" isClosed={(day) => day === "2027-06-21"}
      onValueChange={tell} hint="Any day" />,
    american: () => <DatePicker label="Day" name="day" locale="en-US" today="2027-06-08" />,
    range: () => <DatePicker range label="Stay" name="from" endName="until" locale="en-GB"
      today="2027-06-08" onValueChange={tell} />,
    kept: () => {
      const [day, setDay] = useState("2027-06-18");
      window.set = setDay;
      return <DatePicker label="Day" name="day" locale="en-GB" today="2027-06-08"
        value={day} onValueChange={setDay} />;
    },
    early: () => <DatePicker label="Day" name="day" today="2027-06-08" />,
    "early rating": () => <Rating label="Stay" name="stars" onValueChange={tell} />,
    // Room for three to five nights, until the 30th.
    nights: () => {
      const second = useRef(null);
      window.second = second;
      return <><DatePicker range label="Arrive" endLabel="Leave" aria-label="Your stay"
        endRef={second} name="from" endName="until" locale="en-GB" today="2027-06-08"
        min="2027-06-08" max="2027-06-30" minNights={3} maxNights={5} required
        onValueChange={tell} /><p id="below">Below</p></>;
    },
    over: () => <><DatePicker range label="Arrive" endLabel="Leave" name="from"
      endName="until" locale="en-GB" today="2027-06-08" minNights={1} messages="over"
      hint="Any night" /><p id="below">Below</p></>,
    "kept range": () => {
      const [days, setDays] = useState(["2027-06-18", "2027-06-22"]);
      window.set = setDays;
      return <DatePicker range label="Stay" name="from" endName="until" locale="en-GB"
        today="2027-06-08" value={days[0]} endValue={days[1]}
        onValueChange={(...next) => setDays(next)} />;
    },
    "kept time": () => {
      const [time, setTime] = useState("");
      window.set = setTime;
      return <TimePicker label="Time" name="time" locale="en-GB" value={time}
        onValueChange={setTime} />;
    },
    old: () => <DatePicker label="Born" name="day" locale="en-GB" today="2027-06-08"
      defaultValue="1920-04-03" />,
    "new one": () => <Combobox allowNew label="Fruit" name="town" options={towns} />,
    "new from server": () => <Combobox multiple allowNew label="Fruit" name="town"
      loadOptions={ask} />,
    cities: () => {
      const [country, setCountry] = useState("fr");
      window.set = setCountry;
      return <Combobox label="City" name="town"
        loadOptions={(query) => ask(country + ":" + query)} />;
    },
    towns: () => <Combobox label="Town" name="town" options={towns} onValueChange={tell} />,
    several: () => <Combobox multiple allowNew label="Towns" name="town" options={towns}
      defaultValue={["aber", "bree"]} />,
    server: () => <Combobox label="Town" name="town" loadOptions={ask} />,
    many: () => <Combobox label="Customer" name="town" options={many} />,
    time: () => <TimePicker label="Time" name="time" locale="en-GB" min="09:00" max="12:00"
      isTaken={(time) => time === "10:00"} onValueChange={tell} />,
    evening: () => <TimePicker label="Time" name="time" locale="en-US" min="17:00" max="23:00" />,
    rating: () => <Rating label="Stay" name="stars" />,
  };
  const Page = ({ name }) => {
    const Case = cases[name];
    return <form id="form" onSubmit={(event) => {
      event.preventDefault();
      window.sent = JSON.stringify([...new FormData(event.target)]);
    }}><button type="button" id="before">Before</button><Case />
      <button id="send">Send</button><button type="reset" id="reset">Reset</button></form>;
  };
  let root;
  const makeRoom = () => {
    document.body.innerHTML = "<div id=root style='padding:20px;width:360px'></div>";
    return document.getElementById("root");
  };
  window.show = (name) => {
    told.length = 0;
    root = createRoot(makeRoom());
    root.render(<Page name={name} />);
  };
  window.showEarly = (name = "early") => {
    makeRoom().innerHTML = renderToString(<Page name={name} />);
    window.hydrate = () => hydrateRoot(document.getElementById("root"), <Page name={name} />);
  };
  window.data = () => JSON.stringify([...new FormData(document.getElementById("form"))]);
`);

openPages(code, ["combobox", "date-picker", "rating", "time-picker"]);

const codes = {
  ArrowDown: 40,
  ArrowUp: 38,
  ArrowLeft: 37,
  ArrowRight: 39,
  Home: 36,
  End: 35,
  PageUp: 33,
  PageDown: 34,
  Tab: 9,
  Escape: 27,
  Enter: 13,
  Backspace: 8,
  " ": 32,
};
/** One key after the other, with "Shift+" before one that needs it. */
async function press(...keys) {
  for (const each of keys) {
    const key = each.replace("Shift+", "");
    const event = {
      key,
      code: key === " " ? "Space" : key,
      windowsVirtualKeyCode: codes[key],
      modifiers: key === each ? 0 : 8,
    };
    const text = { Enter: "\r", " ": " " }[key];
    await send("Input.dispatchKeyEvent", {
      type: text ? "keyDown" : "rawKeyDown",
      text,
      ...event,
    });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
  }
}
const type = (text) => send("Input.insertText", { text });
const field = `document.querySelector("[role=combobox]")`;
const focused = `document.activeElement.dataset.day ?? document.activeElement.getAttribute("aria-label") ?? document.activeElement.id`;
const isOpen = `!!document.querySelector(":popover-open")`;
const active = `document.getElementById(${field}.getAttribute("aria-activedescendant"))?.textContent ?? ""`;
const rows = `[...document.querySelectorAll("[role=option]")].map((row) => row.textContent).join()`;
const message = `document.querySelector("[aria-live]").textContent`;
const told = "JSON.stringify(told)";
const day = (value) => `document.querySelector('[data-day="${value}"]')`;
const button = (name) =>
  `document.querySelector('button[aria-label="${name}"]')`;

test("date: typed, written out, and sent", async () => {
  await show("date");
  await run(`${field}.focus()`);
  await type("18/6/27");
  await expect(message, "Fri 18 June 2027", "written out while typing");
  await expect("data()", `[["day","2027-06-18"]]`, "in the form");
  await press("Tab");
  await expect(`${field}.value`, "18/06/2027", "written properly afterwards");
  await expect(focused, "Open the calendar", "the button comes next");
});

test("date: what is wrong is said after typing, and holds the form back", async () => {
  await show("date");
  await run(`${field}.focus()`);
  await type("31/6/2027");
  await expect(message, "Any day", "not while typing");
  await press("Enter");
  await expect(message, "That isn’t a day. Try 08/06/2027.", "with Enter");
  assert.equal(await run("window.sent"), undefined, "nothing is sent");
  await run(`${field}.select()`);
  await type("21/6/2027");
  await press("Tab");
  await expect(message, "Mon 21 June 2027 is closed.", "a closed day");
  await run(`${field}.focus(); ${field}.select()`);
  await type("1/6/2027");
  await press("Tab");
  await expect(
    message,
    "The first day you can pick is Tue 8 June 2027.",
    "too early",
  );
  await expect("data()", `[["day",""]]`, "none of them is in the form");
});

test("date: the calendar with keys only", async () => {
  await show("date");
  await run(`${field}.focus()`);
  await press("ArrowDown");
  await expect(focused, "2027-06-08", "it opens on today");
  const walk = [
    ["ArrowRight", "2027-06-09"],
    ["ArrowDown", "2027-06-16"],
    ["Home", "2027-06-14"],
    ["End", "2027-06-20"],
    ["PageDown", "2027-07-20"],
    ["Shift+PageDown", "2028-05-31"],
    ["PageUp", "2028-04-30"],
    ["Shift+PageUp", "2027-06-08"],
    ["ArrowUp", "2027-06-08"],
    ["ArrowLeft", "2027-06-08"],
  ];
  for (const [key, wanted] of walk) {
    await press(key);
    await expect(focused, wanted, key);
  }
  await press("ArrowRight", "Enter");
  await expect(isOpen, false, "Enter picks and closes");
  await expect(focused, "Open the calendar", "the focus is back");
  await expect(message, "Wed 9 June 2027", "written out");
  await press("Enter");
  await expect(focused, "2027-06-09", "it opens again on the day");
  await press("Escape");
  await expect(isOpen, false, "Escape closes");
  await expect(focused, "Open the calendar", "and the focus is back again");
});

test("date: a closed day can be reached but not picked", async () => {
  await show("date");
  await click(button("Open the calendar"));
  await settle(day("2027-06-21"));
  await click(day("2027-06-21"));
  await wait(100);
  assert.equal(await run(isOpen), true);
  assert.equal(await run(told), "[]");
  assert.match(
    await run(`${day("2027-06-21")}.getAttribute("aria-label")`),
    /closed/,
  );
});

test("date: in American order", async () => {
  await show("american");
  await run(`${field}.focus()`);
  await type("5/6/2027");
  await expect(message, "Thu May 6, 2027", "month first");
});

test("date: a day that was typed before the scripts came is read in the visitor's order", async () => {
  await run("showEarly()");
  await run(
    `Object.defineProperty(navigator, "language", { value: "en-US" }); 0`,
  );
  await run(`${field}.focus()`);
  await type("5/6/2027");
  await run("hydrate(); 0");
  await expect("data()", `[["day","2027-05-06"]]`, "6 May");
  await expect(`${field}.value`, "5/6/2027", "still as typed");
});

test("date: a parent's new day takes the place of what was typed", async () => {
  await show("kept");
  await run(`${field}.focus(); ${field}.select()`);
  await type("nonsense");
  await expect("data()", `[["day",""]]`, "no day");
  await run(`set("2027-07-01")`);
  await expect(`${field}.value`, "01/07/2027", "the parent's day");
});

test("range: two presses, and a first day after the last starts over", async () => {
  await show("range");
  await click(button("Open the calendar"));
  await click(day("2027-06-20"));
  await expect(
    `document.querySelector("[popover] [role=status]").textContent`,
    "Sun 20 June 2027. Now the last day.",
    "what comes next",
  );
  await click(day("2027-06-18"));
  await expect(isOpen, true, "still open");
  await click(day("2027-06-22"));
  await expect(isOpen, false, "done");
  await expect(
    "data()",
    `[["from","2027-06-18"],["until","2027-06-22"]]`,
    "both",
  );
  await expect(message, "Fri 18 June 2027 to Tue 22 June 2027", "written out");
});

test("range: typed backwards", async () => {
  await show("range");
  await run(`${field}.focus()`);
  await type("20/6/2027");
  await press("Tab");
  await type("18/6/2027");
  await press("Tab");
  await expect(message, "The last day is before the first.", "said");
  await expect(
    "data()",
    `[["from","2027-06-20"],["until",""]]`,
    "only the first",
  );
  await click("document.getElementById('reset')");
  await expect("data()", `[["from",""],["until",""]]`, "reset");
  await expect(`${field}.value`, "", "the field too");
});

test("combobox: found, chosen and sent with keys only", async () => {
  await show("towns");
  await run(`${field}.focus()`);
  await type("sao");
  await expect(rows, "São Tomé", "without the accent");
  await expect(active, "São Tomé", "the first one is ready");
  await press("Enter");
  await expect(`${field}.value`, "São Tomé", "chosen");
  await expect(isOpen, false, "closed");
  await expect("data()", `[["town","são tomé"]]`, "in the form");
  assert.equal(
    await run("window.sent"),
    undefined,
    "Enter didn't send the form",
  );
  await press("ArrowDown");
  await expect(active, "São Tomé", "opens on the choice");
  await press("ArrowDown", "Escape");
  await expect(isOpen, false, "Escape closes");
  await expect(`${field}.value`, "São Tomé", "and keeps the choice");
  await press("Enter");
  await expect("window.sent", `[["town","são tomé"]]`, "now Enter sends");
});

test("combobox: a name typed in full counts, another is not sent", async () => {
  await show("towns");
  await run(`${field}.focus()`);
  await type("bree");
  await press("Escape", "Tab");
  await expect("data()", `[["town","bree"]]`, "the whole name");
  await run(`${field}.focus(); ${field}.select()`);
  await type("Nowhere");
  await expect(
    `document.querySelector("[role=listbox]").textContent`,
    "Nothing found",
    "nothing",
  );
  await press("Tab");
  await expect(message, "Choose one from the list.", "said");
  await expect("data()", "[]", "nothing in the form");
  await expect(`${field}.value`, "Nowhere", "what was typed stays");
});

test("combobox: several, with a new one, and the focus stays inside", async () => {
  await show("several");
  await run(`${field}.focus()`);
  await type("Porthkerry");
  await press("Enter");
  await expect(
    "data()",
    `[["town","aber"],["town","bree"],["town","Porthkerry"]]`,
    "added",
  );
  await press("Escape", "Backspace");
  await expect(
    "data()",
    `[["town","aber"],["town","bree"]]`,
    "Backspace takes the last",
  );
  await run(`${button("Remove Bree")}.focus()`);
  await press("Enter");
  await expect(focused, "Remove Aber", "the neighbour");
  await press("Enter");
  await expect(`document.activeElement === ${field}`, true, "the field");
  await click("document.getElementById('reset')");
  await expect("data()", `[["town","aber"],["town","bree"]]`, "reset");
});

test("combobox: a late answer never replaces a newer one", async () => {
  await show("server");
  await run(`${field}.focus()`);
  await type("s");
  await expect(`"s" in asked`, true, "asks for s");
  await type("a");
  await expect(`"sa" in asked`, true, "asks for sa");
  await run(`asked.sa.resolve("Saltreath")`);
  await expect(rows, "Saltreath", "the newer answer");
  await run(`asked.s.resolve("Skye", "Selby")`);
  await wait(150);
  assert.equal(await run(rows), "Saltreath");
});

test("combobox: a list that doesn't load can be asked for again", async () => {
  await show("server");
  await run(`${field}.focus()`);
  await type("x");
  await expect(`"x" in asked`, true, "asks");
  await run(`asked.x.reject(new Error("offline")); delete asked.x`);
  await expect(
    `document.querySelector("[role=listbox]").textContent`,
    "The list didn’t load.Try again",
    "said",
  );
  await press("ArrowDown", "Enter");
  await expect(`"x" in asked`, true, "asks again");
  await run(`asked.x.resolve("Exmouth")`);
  await expect(rows, "Exmouth", "there it is");
});

test("combobox: 2,000 options stay quick", async () => {
  await show("many");
  await click(field);
  await expect(
    `document.querySelectorAll("[role=option]").length`,
    60,
    "only the first rows",
  );
  const time = await run(`(async () => {
    const input = ${field};
    input.focus();
    const times = [];
    for (const letter of "customer 19") {
      const start = performance.now();
      document.execCommand("insertText", false, letter);
      input.offsetHeight;
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      times.push(performance.now() - start);
    }
    return Math.max(...times);
  })()`);
  assert.ok(time < 150, `${time} ms for one letter`);
  await expect(active, "Customer 19", "the first match");
  await run(`document.querySelector("[role=listbox]").scrollTo(0, 1e6)`);
  await expect(
    `document.querySelectorAll("[role=option]").length > 60`,
    true,
    "more rows",
  );
});

test("time: typed, chosen and refused", async () => {
  await show("time");
  await run(`${field}.focus()`);
  await type("930");
  await expect("data()", `[["time","09:30"]]`, "read");
  await press("Enter");
  await expect(`${field}.value`, "09:30", "written properly");
  await expect(isOpen, false, "closed");
  await press("ArrowDown", "ArrowDown");
  await expect(active, "10:30", "the taken one is passed over");
  await press("Enter");
  await expect("data()", `[["time","10:30"]]`, "chosen");
  for (const [typed, wanted] of [
    ["10", "10:00 is taken."],
    ["9:40", "Choose 09:30 or 10:00 instead."],
    ["13", "Choose a time from 09:00 to 12:00."],
    ["later", "That isn’t a time. Try 09:00."],
  ]) {
    await run(`${field}.focus(); ${field}.select()`);
    await type(typed);
    await press("Tab");
    await expect(message, wanted, typed);
    await expect("data()", `[["time",""]]`, `${typed} isn't sent`);
  }
});

test("time: without PM it is the evening when only that is open", async () => {
  await show("evening");
  await run(`${field}.focus()`);
  await type("7");
  await press("Tab");
  await expect("data()", `[["time","19:00"]]`, "seven in the evening");
  await expect(`${field}.value.replace(/\\s/, " ")`, "7:00 PM", "and says so");
});

test("rating: arrow keys, clearing and reset", async () => {
  await show("rating");
  await run(`document.getElementById("before").focus()`);
  await press("Tab", " ");
  await expect("data()", `[["stars","1"]]`, "Space gives one");
  await press("ArrowRight", "ArrowRight");
  await expect("data()", `[["stars","3"]]`, "arrows give more");
  await press("Tab");
  await expect(
    `document.activeElement.textContent`,
    "Clear",
    "Tab leaves the stars",
  );
  await press("Enter");
  await expect("data()", "[]", "cleared");
  await expect(
    `document.activeElement.type`,
    "radio",
    "the focus is on the stars",
  );
  await click(`document.querySelectorAll("[type=radio]")[3].parentElement`);
  await expect("data()", `[["stars","4"]]`, "pressed");
  await click("document.getElementById('reset')");
  await expect("data()", "[]", "reset");
});

test("combobox: Enter adds what isn't in the list", async () => {
  await show("new one");
  await run(`${field}.focus()`);
  await type("Pear");
  await expect(active, "Add “Pear”", "the new one is ready");
  await press("Enter");
  await expect("data()", `[["town","Pear"]]`, "added");
  await run(`${field}.select()`);
  await type("Sal");
  await expect(active, "Saltreath", "one from the list comes first");
});

test("combobox: Enter adds once the server knows nothing like it", async () => {
  await show("new from server");
  await run(`${field}.focus()`);
  await type("Pear");
  await expect(`"Pear" in asked`, true, "asks");
  assert.equal(await run(active), "", "not before the answer");
  await run("asked.Pear.resolve()");
  await expect(active, "Add “Pear”", "ready");
  await press("Enter");
  await expect("data()", `[["town","Pear"]]`, "added");
});

test("combobox: the same new one can't be added or taken away again", async () => {
  await show("several");
  const chosen = `[["town","aber"],["town","bree"],["town","Pear"]]`;
  await run(`${field}.focus()`);
  await type("Pear");
  await press("ArrowDown", "Enter");
  await expect("data()", chosen, "added");
  for (const again of ["Pear", "pear"]) {
    await type(again);
    await wait(100);
    assert.doesNotMatch(await run(rows), /Add/, again);
    await press("Enter");
    await wait(100);
    assert.equal(await run("data()"), chosen, again);
    assert.equal(await run(`${field}.value`), "", "the field is free again");
    assert.equal(await run("window.sent"), undefined, "and nothing is sent");
  }
});

test("combobox: another source starts with a list of its own", async () => {
  await show("cities");
  await click(field);
  await expect(`"fr:" in asked`, true, "asks");
  await run(`asked["fr:"].resolve("Paris", "Lyon")`);
  await expect(rows, "Paris,Lyon", "the first country");
  await press("Escape");
  await run(`set("it")`);
  await press("ArrowDown");
  await expect(isOpen, true, "open again");
  assert.doesNotMatch(await run(rows), /Paris/, "nothing from before");
  await expect(`"it:" in asked`, true, "asks again");
  await run(`asked["it:"].resolve("Rome")`);
  await expect(rows, "Rome", "the second country");
});

test("range: what is seen and what is sent are the same when the parent clears both", async () => {
  await show("kept range");
  const seen = `[...document.querySelectorAll("[role=combobox]")].map((each) => each.value).join()`;
  await run(`${field}.focus(); ${field}.select()`);
  await type("17/6/2027");
  await expect(
    `data()`,
    `[["from","2027-06-17"],["until","2027-06-22"]]`,
    "typed",
  );
  // Before and after the field is left.
  await run(`set(["", ""])`);
  await expect(seen, ",", "cleared while typing");
  await run(`set(["2027-06-18", "2027-06-22"])`);
  await run(`${field}.select()`);
  await type("17/6/2027");
  await press("Tab");
  await run(`set(["", ""])`);
  await expect("data()", `[["from",""],["until",""]]`, "nothing is sent");
  await expect(seen, ",", "nothing is seen");
});

test("time: what is seen and what is sent are the same when the parent clears it", async () => {
  await show("kept time");
  await run(`${field}.focus()`);
  await type("930");
  await expect("data()", `[["time","09:30"]]`, "typed");
  await run(`set("")`);
  await expect("data()", `[["time",""]]`, "nothing is sent");
  await expect(`${field}.value`, "", "nothing is seen");
});

test("date: the year of an old day is among the years", async () => {
  await show("old");
  await click(button("Open the calendar"));
  const year = `document.querySelector("select[aria-label=Year]").value`;
  await expect(year, "1920", "its own year");
});

test("rating: a star that was picked before the scripts came is shown", async () => {
  await run(`told.length = 0; showEarly("early rating")`);
  await run(`document.querySelectorAll("[type=radio]")[3].click()`);
  await run("hydrate(); 0");
  await expect(told, "[[4]]", "the parent knows");
  await expect("data()", `[["stars","4"]]`, "in the form");
  const full = `[...document.querySelectorAll("label svg path:last-child")].filter((star) => !star.classList.contains("opacity-0")).length`;
  await expect(full, 4, "four stars are full");
});

test("date: two days in one field hold the form back", async () => {
  await show("date");
  await run(`${field}.focus(); ${field}.select()`);
  await type("18-20 June");
  await press("Tab");
  await expect("data()", `[["day",""]]`, "neither is sent");
  await expect(
    `/more than one day/.test(${field}.validationMessage)`,
    true,
    "and it says why",
  );
});

const fieldAt = (at) => `document.querySelectorAll("[role=combobox]")[${at}]`;
const seen = `[...document.querySelectorAll("[role=combobox]")].map((each) => each.value).join()`;

test("range: each field has its own label, and a ref reaches the second", async () => {
  await show("nights");
  const names = `[...document.querySelectorAll("[role=combobox]")].map((each) => each.labels[0].innerText + (each.ariaLabel ?? "")).join()`;
  await expect(names, "Arrive *,Leave *");
  assert.equal(
    await run(`document.querySelector("fieldset").ariaLabel`),
    "Your stay",
  );
  await run("second.current.focus()");
  assert.equal(await run(`document.activeElement === ${fieldAt(1)}`), true);
  // The second label stands over the second field, in both directions.
  for (const dir of ["ltr", "rtl"]) {
    await run(`document.documentElement.dir = "${dir}"`);
    const off = await run(`(() => {
      const side = "${dir}" === "ltr" ? "left" : "right";
      const input = ${fieldAt(1)};
      return Math.abs(input.getBoundingClientRect()[side] - input.labels[0].getBoundingClientRect()[side]);
    })()`);
    await run(`document.documentElement.dir = "ltr"`);
    assert.ok(off < 1, `${dir}: ${off}px apart`);
  }
});

test("range: too few or too many typed nights are said, kept and not sent", async () => {
  await show("nights");
  await run(`${fieldAt(0)}.focus()`);
  await type("10/6/2027");
  for (const [typed, said] of [
    ["10/6/2027", "3 nights at least."],
    ["12/6/2027", "3 nights at least."],
    ["16/6/2027", "5 nights at most."],
  ]) {
    await run(`${fieldAt(1)}.focus(); ${fieldAt(1)}.select()`);
    await type(typed);
    await press("Tab");
    await expect(message, said, typed);
    assert.equal(await run("data()"), `[["from","2027-06-10"],["until",""]]`);
    assert.equal(await run(seen), `10/06/2027,${typed}`, "still there");
    await run(`document.getElementById("send").click()`);
    assert.equal(await run("window.sent"), undefined, "held back");
  }
  await run(`${fieldAt(1)}.focus(); ${fieldAt(1)}.select()`);
  await type("13/6/2027");
  await expect("data()", `[["from","2027-06-10"],["until","2027-06-13"]]`);
  // Another first day can make them too few again.
  await run(`${fieldAt(0)}.focus(); ${fieldAt(0)}.select()`);
  await type("11/6/2027");
  await press("Tab");
  await expect("data()", `[["from","2027-06-11"],["until",""]]`);
  assert.equal(await run(seen), "11/06/2027,13/06/2027");
  // The 28th leaves no room for three nights.
  await run(`${fieldAt(0)}.focus(); ${fieldAt(0)}.select()`);
  await type("28/6/2027");
  await press("Tab");
  await expect(message, "The last day you can pick is Sun 27 June 2027.");
});

test("range: the calendar marks the days that can't be the last, and says why", async () => {
  await show("nights");
  await click(button("Open the calendar"));
  const state = (value) =>
    `${day(value)}.ariaDisabled + " " + ${day(value)}.ariaLabel`;
  await expect(
    state("2027-06-28"),
    "true Monday 28 June 2027, 3 nights at least",
  );
  assert.match(await run(state("2027-06-27")), /^null/);
  const height = `document.querySelector(":popover-open").offsetHeight`;
  await settle(day("2027-06-10"));
  const before = await run(height);
  await click(day("2027-06-10"));
  await expect(
    state("2027-06-10"),
    "true Thursday 10 June 2027, Arrive, 3 nights at least",
    "the first day itself",
  );
  await expect(
    `[...document.querySelectorAll(":popover-open [role=status] p")].map((line) => line.innerText).join(" ")`,
    "Thu 10 June 2027. Now the last day. 3 nights at least. 5 nights at most.",
    "the rules in words",
  );
  assert.equal(await run(height), before, "nothing moves");
  assert.match(await run(state("2027-06-12")), /^true .*3 nights at least$/);
  assert.match(await run(state("2027-06-13")), /^null/);
  assert.match(await run(state("2027-06-15")), /^null/);
  assert.match(await run(state("2027-06-16")), /^true .*5 nights at most$/);
  // An earlier one starts over.
  assert.match(await run(state("2027-06-09")), /^null/);
  for (const off of ["2027-06-10", "2027-06-12", "2027-06-16"]) {
    await click(day(off));
    assert.equal(await run("data()"), `[["from","2027-06-10"],["until",""]]`);
  }
  // With keys a marked day can be reached and heard, and not chosen.
  await run(`${day("2027-06-10")}.focus()`);
  await press("ArrowRight", "Enter");
  assert.equal(await run(focused), "2027-06-11");
  assert.equal(await run("data()"), `[["from","2027-06-10"],["until",""]]`);
  // Though it is required, a wrong first day can be taken back.
  await run(
    `[...document.querySelectorAll(":popover-open button")].find((each) => each.innerText === "Clear").click()`,
  );
  await expect("data()", `[["from",""],["until",""]]`);
});

test("messages over the page take no room, and nothing moves", async () => {
  await show("over");
  const top = `document.getElementById("below").getBoundingClientRect().top`;
  const box = `${field}.parentElement.getBoundingClientRect().bottom`;
  const line = `document.querySelector("[aria-live] p").getBoundingClientRect()`;
  const start = await run(top);
  assert.ok(start - (await run(box)) < 1, "no room is kept");
  await expect(`${line}.width <= 1`, true, "the hint waits for the focus");
  await run(`${field}.focus()`);
  await expect(`${line}.width > 40`, true, "and is there with it");
  await type("10/6/2027");
  await press("Tab");
  await type("10/6/2027");
  await press("Tab");
  await expect(message, "One night at least.");
  await expect(`${line}.width > 40 && ${line}.top > ${box}`, true, "is seen");
  assert.equal(await run(top), start);
});
