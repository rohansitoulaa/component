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
  setSize,
  show,
  wait,
} from "./page.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { LineChart } from "@/library/line-chart/line-chart";
  import { WeekCalendar } from "@/library/week-calendar/week-calendar";
  import { bookings, hours, now, people } from "@/lib/smeech";
  const Week = (props) => <WeekCalendar bookings={bookings} hours={hours} now={now} {...props} />;
  const calls = [
    [8, 12, 13, null, 21, 26, 33, 39, 47, 14],
    [9, 11, 10, 14, 18, 22, 27, 31, 38, 44, 61, 58, 52, 47, 41, 36, 30, 27, 22, 15],
  ];
  const Calls = ({ lines = calls, ...props }) => <LineChart title="Calls a week" summary="Some."
    labels={calls[1].slice(0, lines[1].length || 20).map((_, index) => ({ label: index + 1 + " Aug", longLabel: "Week " + (index + 1) }))}
    lines={[{ name: "This autumn", values: lines[0] }, { name: "Last autumn", inSentence: "last autumn", values: lines[1] }]}
    partialFrom={9} format={(value) => value + " calls"} remarks={[{ at: 10, text: "First frost" }]} {...props} />;
  const cases = {
    week: () => <Week />,
    weekAtNight: () => <Week bookings={[...bookings,
      { id: "early", title: "Quarry House by the old lime kiln", start: "2027-10-05T02:10", end: "2027-10-05T03:30", person: "Wilf" },
      { id: "late", title: "The Plough", start: "2027-10-05T22:00", end: "2027-10-06T01:00", person: "Tariq" }]} />,
    weekWithAll: () => <Week people={people} onAdd={(day, time) => (window.asked = day + " " + time)} />,
    weekOfPeople: () => {
      const [names, setNames] = useState(people);
      window.setNames = setNames;
      return <Week people={names} />;
    },
    weekOpen: () => {
      const [time, setTime] = useState("2027-10-10T23:50");
      window.setTime = setTime;
      return <Week now={time} />;
    },
    weekWrong: () => <Week bookings={[...bookings,
      { id: "x", title: "Kiln Cottage", start: "07/10/2027 09:00", end: "" },
      ...Array.from({ length: 9 }, (_, at) => ({ id: "y" + at, title: "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch " + at, start: "", end: "" }))]} />,
    weekLoading: () => {
      const [isLoading, setLoading] = useState(true);
      window.load = () => setLoading(false);
      return <Week loading={isLoading} bookings={isLoading ? [] : bookings} />;
    },
    chart: () => <Calls />,
    touching: () => <Calls lines={[[1, 2, 3, 30], [4, 5, 6, 31]]} partialFrom={undefined} remarks={[]} />,
    edges: () => <Calls remarks={[{ at: 0, text: "The first day of all" }, { at: 19, text: "The last day of all" }]} />,
    loading: () => {
      const [isLoading, setLoading] = useState(true);
      window.load = () => setLoading(false);
      return <Calls loading={isLoading} lines={isLoading ? [[], []] : calls} />;
    },
    close: () => <Calls remarks={[{ at: 9, text: "The first frost" }, { at: 10, text: "The second frost" }]} />,
  };
  let root;
  window.show = (name) => {
    root?.unmount();
    document.body.innerHTML = "<div></div>";
    root = createRoot(document.body.firstChild);
    const Case = cases[name];
    root.render(<Case />);
  };
`);
openPages(code, [
  "line-chart",
  "week-calendar",
  "button",
  "popover",
  "select",
  "time-picker",
]);

const chart = "document.querySelector('[role=slider]')";
const said = `${chart}.getAttribute('aria-valuetext')`;

test("line chart: the keys go from point to point, and hear both lines", async () => {
  await show("chart");
  await run(`${chart}.focus()`);
  await expect(said, "Week 10, 14 calls so far, last autumn 44", "now first");
  for (const [key, words] of [
    ["ArrowLeft", "Week 9, 47 calls, last autumn 38"],
    ["Home", "Week 1, 8 calls, last autumn 9"],
    ["ArrowLeft", "Week 1, 8 calls, last autumn 9"],
    ["End", "Week 20, last autumn 15 calls"],
  ]) {
    await press(key);
    await expect(said, words, key);
  }
  for (let at = 0; at < 16; at++) await press("ArrowLeft");
  await expect(said, "Week 4, no figure, last autumn 14", "the gap");
});

test("line chart: the nearest point is the one that is pointed at", async () => {
  await show("chart");
  const [x, y, width, height] = await run(`(() => {
    const { x, y, width, height } = ${chart}.getBoundingClientRect();
    return [x, y, width, height];
  })()`);
  const before = await run(`document.querySelector("section").offsetHeight`);
  for (let at = 0; at < 20; at++) {
    await mouse(
      "mouseMoved",
      x + (width / 19) * Math.min(at + 0.4, 18.9),
      y + 5,
      0,
    );
    await expect(
      `${said}.startsWith("Week ${at + 1},")`,
      true,
      `point ${at + 1}`,
    );
  }
  await clickAt(x + (width / 19) * 8, y + height - 3);
  await expect(said, "Week 9, 47 calls, last autumn 38", "a press");
  const dots = await run(
    `[...document.querySelectorAll("[role=slider] > .size-3")].map((dot) => {
      const { x, width } = dot.getBoundingClientRect(); return Math.round(x + width / 2); })`,
  );
  const wanted = Math.round(x + (width / 19) * 8);
  assert.equal(dots.length, 2);
  for (const dot of dots) assert.ok(Math.abs(dot - wanted) <= 1);
  assert.equal(
    await run(`document.querySelector("section").offsetHeight`),
    before,
  );
});

test("line chart: from right to left the time runs the other way", async () => {
  await show("chart");
  await run(`document.documentElement.dir = "rtl"`);
  const [x, y] = await run(`(() => {
    const { x, y } = ${chart}.getBoundingClientRect(); return [x, y]; })()`);
  await mouse("mouseMoved", x + 2, y + 5, 0);
  await expect(said, "Week 20, last autumn 15 calls", "the left edge");
  await mouse("mouseMoved", 1, 1, 0);
  await run(`${chart}.focus()`);
  await press("ArrowRight");
  await expect(
    said,
    "Week 9, 47 calls, last autumn 38",
    "to the right is back",
  );
});

for (const width of [320, 375, 640, 768, 1440, 1920]) {
  test(`line chart: no two words touch and none leaves the page at ${width}`, async () => {
    await setSize(width, 800);
    for (const name of ["chart", "touching", "edges", "close"]) {
      await show(name);
      for (const dir of ["ltr", "rtl"]) {
        await run(`document.documentElement.dir = "${dir}"`);
        const wrong = await run(`(() => {
          const words = [];
          const texts = document.createTreeWalker(document.querySelector("section > div"), NodeFilter.SHOW_TEXT);
          while (texts.nextNode()) {
            const parent = texts.currentNode.parentElement;
            if (parent.closest("details") || !parent.checkVisibility()) continue;
            const range = document.createRange();
            range.selectNodeContents(parent);
            const isCut = getComputedStyle(parent).overflowX === "hidden";
            words.push({ text: parent.innerText, box: (isCut ? parent : range).getBoundingClientRect() });
          }
          const root = document.documentElement;
          const found = words.flatMap(({ text, box }, at) => [
            (box.left < 0 || box.right > root.clientWidth) && text + " leaves",
            ...words.slice(at + 1).map((other) =>
              box.left < other.box.right + 2 && other.box.left < box.right + 2 &&
              box.top < other.box.bottom - 1 && other.box.top < box.bottom - 1 &&
              text + " on " + other.text),
          ]).filter(Boolean);
          if (words.length < 6) found.push("only " + words.length);
          if (root.scrollWidth > root.clientWidth) found.push("scrolls");
          return found.join();
        })()`);
        assert.equal(wrong, "", `${name} ${dir}`);
      }
    }
  });
}

for (const width of [320, 375, 1440]) {
  test(`line chart: nothing moves while it loads or is looked at, at ${width}`, async () => {
    await setSize(width, 800);
    const height = `document.querySelector("section").offsetHeight`;
    await show("loading");
    const before = await run(height);
    await run("load()");
    await expect(`!!${chart}`, true, "loaded");
    assert.equal(await run(height), before);
    await run(`${chart}.focus()`);
    await press("Home");
    for (let at = 0; at < 20; at++) {
      assert.equal(await run(height), before, `point ${at + 1}`);
      await press("ArrowRight");
    }
  });
}

/** The headings of the days in sight. */
const days = `[...document.querySelectorAll("h3")]
  .filter((day) => day.parentElement.checkVisibility())
  .map((day) => day.firstChild.innerText.replace(/ October.*/, "")).join()`;
const button = (words) =>
  `[...document.querySelectorAll("section button")].find((each) => each.checkVisibility() && each.textContent.includes("${words}"))`;
const opened = `document.querySelector(":popover-open")?.innerText.replace(/\\n+/g, "|")`;

for (const [width, wanted] of [
  [320, "Tuesday 5"],
  [375, "Tuesday 5"],
  [768, "Monday 4,Tuesday 5,Wednesday 6"],
  [
    1024,
    "Monday 4,Tuesday 5,Wednesday 6,Thursday 7,Friday 8,Saturday 9,Sunday 10",
  ],
  [
    1440,
    "Monday 4,Tuesday 5,Wednesday 6,Thursday 7,Friday 8,Saturday 9,Sunday 10",
  ],
  [
    1920,
    "Monday 4,Tuesday 5,Wednesday 6,Thursday 7,Friday 8,Saturday 9,Sunday 10",
  ],
]) {
  test(`week calendar: every name can be read whole at ${width}`, async () => {
    await setSize(width, 900);
    await show("week");
    await expect(days, wanted, "the days in sight");
    for (const dir of ["ltr", "rtl"]) {
      await run(`document.documentElement.dir = "${dir}"`);
      const wrong = await run(`(() => {
        const root = document.documentElement;
        const boxes = [...document.querySelectorAll("section ol > li")].filter((each) => each.checkVisibility());
        const found = boxes.flatMap((li, at) => {
          const box = li.getBoundingClientRect();
          const name = li.querySelector("[aria-hidden] .font-semibold");
          const range = document.createRange();
          if (name) range.selectNodeContents(name);
          const words = name && range.getBoundingClientRect();
          return [
            words && (words.left < box.left || words.right > box.right || words.bottom > box.bottom) && name.innerText + " is cut",
            (box.left < 0 || box.right > root.clientWidth) && li.innerText + " leaves",
            ...boxes.slice(at + 1).map((other) => {
              const next = other.getBoundingClientRect();
              return box.left < next.right - 1 && next.left < box.right - 1 && box.top < next.bottom - 1 && next.top < box.bottom - 1 && li.innerText + " on " + other.innerText;
            }),
          ].filter(Boolean);
        });
        if (boxes.length < 6) found.push("only " + boxes.length);
        if (root.scrollWidth > root.clientWidth) found.push("scrolls");
        return found.join("; ");
      })()`);
      assert.equal(wrong, "", dir);
    }
  });
}

test("week calendar: a booking opens beside itself, and Escape goes back to it", async () => {
  await setSize(1440, 900);
  await show("week");
  await click(button("Imogen Rudd"));
  await expect(
    opened,
    "Imogen Rudd|9:00 to 11:00, Wilf|A jackdaw’s nest. There is a dog.|The assistant booked it",
    "its details",
  );
  await press("Escape");
  await expect(opened, undefined, "closed");
  await expect(
    `document.activeElement === ${button("Imogen Rudd")}`,
    true,
    "the focus",
  );
});

test("week calendar: a visit at night stands over or under its day and opens", async () => {
  for (const width of [375, 768, 1440]) {
    await setSize(width, 1100);
    await show("weekAtNight");
    const [early, day, late] = await run(`(() => {
      const get = (words) => ${button("WORDS").replace("WORDS", '" + words + "')}.getBoundingClientRect();
      return [get("2:10"), get("Ogilvy"), get("22:00")].map(({ top, bottom }) => [top, bottom]);
    })()`);
    assert.ok(early[1] < day[0] && day[1] < late[0], `in order at ${width}`);
    await click(button("2:10"));
    await expect(
      opened,
      "Quarry House by the old lime kiln|2:10 to 3:30, Wilf",
      "its details",
    );
    await press("Escape");
  }
});

test("week calendar: the third at the same time is behind a button", async () => {
  await setSize(1440, 900);
  await show("week");
  await click(button("1 more"));
  await expect(
    opened,
    "1 more|Tarn Lane 2, a price|11:30 to 12:30, Hattie|Smoke comes back into the room",
    "who it is",
  );
  await press("Escape");
  // On one day there is room for all three.
  await setSize(375, 900);
  await expect(`!!${button("Tarn Lane 2")}`, true, "on a phone");
  await expect(`!!${button("1 more")}`, false, "no button there");
});

test("week calendar: from day to day and week to week, with the keyboard", async () => {
  await setSize(375, 900);
  await show("week");
  await run(`${button("Friday 8")}.focus()`);
  await press("Enter");
  await expect(days, "Friday 8", "a day");
  await run(`${button("After")}.focus()`);
  await press("Enter");
  await expect(
    "document.querySelector('h2').innerText",
    "11 to 17 October",
    "a week on",
  );
  await expect(days, "Friday 15", "the same day of it");
  assert.match(
    await run("document.querySelector('section').innerText"),
    /Nothing on Friday\./,
  );
  assert.equal(
    await run(`document.activeElement === ${button("After")}`),
    true,
  );
  await run(`${button("Today")}.focus()`);
  await press("Enter");
  await expect(days, "Tuesday 5", "back to now");
});

test("week calendar: whose bookings, and adding one", async () => {
  await setSize(1440, 900);
  await show("weekWithAll");
  await click("document.querySelector('[role=combobox]')");
  await click(
    `[...document.querySelectorAll("[role=option]")].find((each) => each.innerText === "Hattie")`,
  );
  await expect(
    `[...document.querySelectorAll("section ol > li")].filter((each) => each.checkVisibility()).length`,
    2,
    "Hattie has two",
  );
  await click(button("Add a booking, Thursday 7 October"));
  await expect(
    "document.querySelector(':popover-open input').value",
    "08:00",
    "it starts when it opens",
  );
  await click(
    `[...document.querySelectorAll(":popover-open button")].find((each) => each.innerText === "Go on")`,
  );
  await expect("window.asked", "2027-10-07 08:00", "what the app hears");
  await expect(opened, undefined, "closed");
});

test("week calendar: whose bookings, when that person is gone", async () => {
  await setSize(1440, 900);
  await show("weekOfPeople");
  const all = `new Set([...document.querySelectorAll("[data-said]")].map((each) => each.textContent)).size`;
  const before = await run(all);
  await click("document.querySelector('[role=combobox]')");
  await click(
    `[...document.querySelectorAll("[role=option]")].find((each) => each.innerText === "Hattie")`,
  );
  await expect(all, 2, "only hers");
  await run(`setNames(["Wilf"])`);
  await expect(all, before, "without a choice nobody is left out");
  await run(`setNames(["Wilf", "Tariq"])`);
  await expect(
    "document.querySelector('[role=combobox]').innerText.trim()",
    "Everyone",
    "and it says so",
  );
  assert.equal(await run(all), before);
});

test("week calendar: left open over Sunday night it goes on, unless a week was chosen", async () => {
  const title = "document.querySelector('h2').innerText";
  await setSize(1440, 900);
  await show("weekOpen");
  await expect(title, "4 to 10 October", "Sunday");
  await run(`setTime("2027-10-11T00:10")`);
  await expect(title, "11 to 17 October", "Monday");
  await click(button("After"));
  await run(`setTime("2027-10-18T00:10")`);
  await wait(100);
  assert.equal(await run(title), "18 to 24 October");
  await run(`setTime("2027-10-25T00:10")`);
  await wait(100);
  assert.equal(await run(title), "18 to 24 October", "it was chosen");
  await click(button("Today"));
  await expect(title, "25 to 31 October", "today again");
  await run(`setTime("2027-11-01T00:10")`);
  await expect(title, "1 to 7 November", "and it goes on again");
  await setSize(375, 900);
  await expect(days, "Monday 1 November, today", "with its day");
});

test("week calendar: the ones without a time open, and fit", async () => {
  for (const width of [320, 1440]) {
    await setSize(width, 900);
    await show("weekWrong");
    assert.equal(
      await run(
        "document.documentElement.scrollWidth - document.documentElement.clientWidth",
      ),
      0,
    );
    await click(button("Kiln Cottage"));
    await expect(
      "document.querySelector(':popover-open').innerText.includes('07/10/2027 09:00')",
      true,
      "what is written there",
    );
    await press("Escape");
    await expect(
      `document.activeElement === ${button("Kiln Cottage")}`,
      true,
      "back",
    );
  }
});

test("week calendar: nothing moves when the week arrives", async () => {
  for (const width of [375, 768, 1440]) {
    await setSize(width, 900);
    await show("weekLoading");
    const height = `document.querySelector("section").offsetHeight`;
    const before = await run(height);
    await run("load()");
    await expect(`!!${button("Ogilvy")}`, true, "arrived");
    assert.equal(await run(height), before, `${width}`);
  }
});
