import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const first = {
  "line chart": "line-chart",
  "line graph": "line-chart",
  "time series": "line-chart",
  "year over year": "line-chart",
  "week calendar": "week-calendar",
  "week view": "week-calendar",
  "staff calendar": "week-calendar",
  timetable: "week-calendar",
  "sortable list": "sortable-list",
  reorder: "sortable-list",
  "drag handle": "sortable-list",
  "call order": "sortable-list",
  board: "board",
  kanban: "board",
  pipeline: "board",
  trello: "board",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { LineChart } from "@/library/line-chart/line-chart";
  import { WeekCalendar } from "@/library/week-calendar/week-calendar";
  import { Board } from "@/library/board/board";
  import { SortableList } from "@/library/sortable-list/sortable-list";
  import * as smeech from "@/lib/smeech";
  globalThis.drawList = (props) => renderToString(
    <SortableList label="Who first" items={smeech.callOrder} onOrderChange={() => {}} {...props} />);
  globalThis.drawBoard = (props) => renderToString(
    <Board title="Jobs" columns={smeech.stages} onMove={() => {}}
      cards={smeech.jobs.map(({ stage, amount, ...job }) => ({ ...job, column: stage, amount: amount && "£" + amount }))} {...props} />);
  globalThis.drawWeek = (props) => renderToString(
    <WeekCalendar now={smeech.now} hours={smeech.hours} bookings={smeech.bookings} {...props} />);
  globalThis.drawChart = (lines, props) => renderToString(
    <LineChart title="Calls" summary="Some calls."
      labels={Array.from({ length: Math.max(0, ...lines.map((line) => line.length)) }, (_, index) =>
        ({ label: "W" + index, longLabel: "Week " + index }))}
      lines={lines.map((values, index) => ({ name: ["Now", "Before"][index], values }))} {...props} />);
`);
new Function("require", code)(createRequire(import.meta.url));
const { drawBoard, drawChart, drawList, drawWeek } = globalThis;
const toText = (html) =>
  html
    .replaceAll("<!-- -->", "")
    .replaceAll(/<[^>]*>/g, " ")
    .replaceAll(/\s+/g, " ");
/** What is written at the lines across, from the foot up. */
const getScale = (values, baseline) =>
  [
    ...drawChart([values], { baseline }).matchAll(
      /<span dir="ltr">([^<]*)<\/span>/g,
    ),
  ].map(([, words]) => words);
const getPaths = (html) =>
  [...html.matchAll(/<path d="([^"]*)"/g)].map(([, path]) => path);
const count = (words, part) => words.split(part).length - 1;

test("line chart: the lines across are round numbers, from zero", () => {
  assert.deepEqual(getScale([8, 61, 12]), ["0", "40", "80"]);
  assert.deepEqual(getScale([1]), ["0", "1", "2"]);
  assert.deepEqual(getScale([0, 0]), ["0", "1", "2"]);
  assert.deepEqual(getScale([0.0003]), ["0", "0.0002", "0.0004"]);
  assert.deepEqual(getScale([40_000_000]), ["0", "20M", "40M"]);
  assert.deepEqual(getScale([-3, 7]), ["-4", "0", "4", "8"]);
  assert.deepEqual(getScale([-9, -2]), ["-10", "-5", "0"]);
  // A room's temperature.
  assert.deepEqual(getScale([19.1, 20.6], "auto"), ["19", "20", "21"]);
  for (const same of [18, 0, -4, 0.2]) {
    const scale = getScale([same, same], "auto").map(Number);
    assert.ok(scale[0] <= same && same < scale.at(-1), `${scale}`);
    assert.equal(new Set(scale).size, scale.length);
  }
});

test("line chart: a gap breaks the line, and is never a zero", () => {
  const html = drawChart([[5, 6, null, 8, Number.NaN, 2, 3]]);
  const [path] = getPaths(html);
  assert.equal(count(path, "M"), 3);
  assert.equal(count(path, "L"), 2);
  // The one between two gaps has nobody to be joined with.
  assert.equal(count(html, "rounded-full"), 1);
  const text = toText(drawChart([[5, null, 0]]));
  assert.match(text, /Week 1 no figure/);
  assert.match(text, /Week 2 0/);
});

test("line chart: what isn't over yet is drawn apart and said", () => {
  const html = drawChart(
    [
      [5, 6, 2],
      [4, 5, 9, 7],
    ],
    { partialFrom: 2 },
  );
  // The one it is compared with, and the one it is about, up to the last full
  // week. A line down to two days of a week would say that it fell.
  assert.deepEqual(
    getPaths(html).map((path) => count(path, "L")),
    [3, 1],
  );
  assert.equal(count(html, "border-primary"), 2, "its ring, and its name");
  assert.match(html, />so far</);
  assert.match(html, /aria-valuetext="Week 2, 2 so far, Before 9"/);
  assert.match(toText(html), /Week 2 2 so far 9/);
  // The week after hasn't come. That is neither a zero nor a gap.
  assert.match(toText(html), /Week 3 – 7/);
});

test("line chart: of thousands of points the highest and lowest stay", () => {
  const values = Array.from({ length: 5000 }, () => 50);
  values[1234] = 100;
  values[3210] = 0;
  const [path] = getPaths(drawChart([values]));
  assert.ok(count(path, "L") < 1000, `${count(path, "L")} points`);
  assert.match(path, / 0L/);
  assert.match(path, / 100L/);
});

test("line chart: one point, and a year of days", () => {
  const one = drawChart([[4]]);
  assert.match(one, /aria-valuetext="Week 0, 4"/);
  assert.doesNotMatch(one, /NaN|Infinity/);
  const year = drawChart([
    Array.from({ length: 365 }, (_, day) => day % 40),
    Array.from({ length: 365 }, (_, day) => (day * 7) % 50),
  ]);
  assert.equal(year.match(/<tr/g).length, 366);
  assert.ok(year.length < 120_000, `${year.length} characters`);
});

test("line chart: nothing yet and nothing to be had are two sentences", () => {
  const nothing = drawChart([[]], { emptyText: "No calls yet." });
  assert.match(nothing, /No calls yet\./);
  const failed = drawChart([[null, null]], { emptyText: "No calls yet." });
  assert.doesNotMatch(failed, /No calls yet/);
  assert.match(failed, /The figures couldn’t be had\./);
  for (const html of [nothing, failed])
    assert.doesNotMatch(html, /slider|<table/);
  // Zeros that were counted are figures.
  assert.match(drawChart([[0, 0]]), /slider/);
  assert.match(drawChart([[]], { loading: true }), /aria-busy="true"/);
  assert.doesNotMatch(drawChart([[]], { loading: true }), /Nothing to show/);
});

test("line chart: small and large figures are written whole in the table", () => {
  assert.match(toText(drawChart([[0.0003, 0.0001]])), /Week 0 0\.0003/);
  const large = toText(drawChart([[40_000_000, 1_234_567]]));
  assert.match(large, /40M/);
  assert.match(large, /1,234,567/);
});

test("line chart: a remark stands at its point and in the table", () => {
  const html = drawChart([[4, 6, 5]], {
    remarks: [{ at: 1, text: "First frost" }],
  });
  assert.equal(count(html, "First frost"), 2);
  assert.match(toText(html), /Week 1, First frost 6/);
});

const day = (date) => `2027-10-${date}`;
const visit = (start, end, more) => ({
  id: `${start} ${more?.title}`,
  title: "Fell",
  start,
  end,
  person: "Wilf",
  ...more,
});
/** What is read out in each day, in the order of the page. Three at the same
    time are in it twice: once for slim columns, once for wide ones. */
const getDays = (html) =>
  html
    .split("<h3")
    .slice(1)
    .map((part) => [
      ...new Set(
        [...part.matchAll(/data-said=""[^>]*>([^<]*)</g)].map(
          ([, words]) => words,
        ),
      ),
    ]);
/** The places of the bookings, in pixels. */
const getBoxes = (html) =>
  [...html.matchAll(/<li[^>]*style="([^"]*)"/g)].map(([, style]) =>
    Object.fromEntries(
      style.split(";").map((each) => {
        const [name, value] = each.split(":");
        return [name, Number.parseFloat(value)];
      }),
    ),
  );

test("week calendar: it reads as a diary, day by day", () => {
  const html = drawWeek();
  assert.match(html, /<h2[^>]*>4 to 10 October<\/h2>/);
  const days = getDays(html);
  assert.equal(days.length, 7);
  assert.deepEqual(days[1], [
    "Ogilvy, 8:30 to 9:30, Wilf",
    "Bakery, Quay St, 9:00 to 11:00, Tariq, Two flues",
    "Devane, 11:00 to 12:00, Wilf",
    "Marsh, 11:00 to 12:00, Tariq",
    "Tarn Lane 2, a price, 11:30 to 12:30, Hattie, Smoke comes back into the room",
    "Fenn, 14:00 to 15:00, Wilf, Called off",
  ]);
  assert.match(toText(html), /Tuesday 5 October, today/);
});

test("week calendar: the week around now, whatever the zone of the server", () => {
  const { TZ } = process.env;
  try {
    const all = ["Pacific/Auckland", "America/Los_Angeles", "UTC"].map(
      (zone) => {
        process.env.TZ = zone;
        return drawWeek();
      },
    );
    assert.equal(all[0], all[1]);
    assert.equal(all[1], all[2]);
  } finally {
    if (TZ === undefined) delete process.env.TZ;
    else process.env.TZ = TZ;
  }
  assert.match(drawWeek({ week: day("30") }), /25 to 31 October</);
  assert.match(drawWeek({ week: "2027-10-01" }), /27 September to 3 October</);
  assert.match(
    drawWeek({ week: "2027-12-31" }),
    /27 December to 2 January 2028</,
  );
  assert.match(drawWeek({ firstDay: 7 }), /3 to 9 October</);
});

test("week calendar: an hour is an hour, and opening hours are all it shows", () => {
  const html = drawWeek({
    bookings: [visit("2027-10-07T09:00", "2027-10-07T11:00")],
  });
  const [box] = getBoxes(html);
  assert.equal(box.top, 56);
  assert.equal(box.height, 112);
  assert.match(html, />8:00</);
  assert.match(html, />16:00</);
  assert.doesNotMatch(html, />7:00<|>17:00</);
  const near = drawWeek({
    bookings: [visit("2027-10-07T07:30", "2027-10-07T08:30")],
  });
  assert.match(near, />7:00</);
  assert.equal(getBoxes(near)[0].top, 28);
});

test("week calendar: a visit at night doesn't stretch the week, and isn't hidden", () => {
  const night = drawWeek({
    bookings: [
      visit("2027-10-07T02:10", "2027-10-07T03:30", { title: "Early" }),
      visit("2027-10-07T21:00", "2027-10-07T22:00", { title: "Late" }),
      visit("2027-10-10T04:00", "2027-10-10T05:00", { title: "Sunday" }),
    ],
  });
  assert.doesNotMatch(night, />7:00<|>17:00</);
  assert.equal(getBoxes(night).length, 0, "none in the hours");
  assert.match(toText(night), / 2:10 Early .* 21:00 Late /);
  assert.deepEqual(getDays(night)[3], [
    "Early, 2:10 to 3:30, Wilf",
    "Late, 21:00 to 22:00, Wilf",
  ]);
  assert.equal(getDays(night)[6].length, 1, "also on a closed day");
  // From inside the hours far out of them: one more hour, and both times.
  const long = drawWeek({
    bookings: [visit("2027-10-07T14:00", "2027-10-07T23:15")],
  });
  assert.doesNotMatch(long, />18:00</);
  assert.equal(getBoxes(long)[0].height, 4 * 56);
  assert.match(toText(long), / 14:00 to 23:15 Wilf /);
  // A week of holidays keeps the usual hours.
  const holidays = drawWeek({
    closedDays: [4, 5, 6, 7, 8, 9, 10].map((each) => ({
      date: `2027-10-${String(each).padStart(2, "0")}`,
    })),
    bookings: [visit("2027-10-07T02:00", "2027-10-07T03:00")],
  });
  assert.equal(getBoxes(holidays).length, 0);
  assert.match(holidays, />8:00</);
});

test("week calendar: over midnight it stands on both days", () => {
  const html = drawWeek({
    bookings: [visit("2027-10-07T22:00", "2027-10-08T02:00")],
  });
  const days = getDays(html);
  assert.equal(days[3].length, 1);
  assert.equal(days[4].length, 1);
  assert.match(
    days[3][0],
    /Fell, Thursday 7 October, 22:00 to Friday 8 October, 2:00, Wilf/,
  );
  const until = drawWeek({
    bookings: [visit("2027-10-07T22:00", "2027-10-08T00:00")],
  });
  assert.equal(
    getDays(until)[4].length,
    0,
    "midnight belongs to the day before",
  );
});

test("week calendar: the night the clocks change is drawn once", () => {
  // Britain goes back on 31 October 2027. 1:00 to 2:00 comes twice.
  const html = drawWeek({
    week: day("25"),
    hours: [{ day: 7, from: "00:00", to: "06:00" }],
    bookings: [visit("2027-10-31T01:30", "2027-10-31T03:00")],
  });
  assert.match(html, /Fell, 1:30 to 3:00/);
  const [box] = getBoxes(html);
  assert.equal(box.top, 84);
  assert.equal(box.height, 84);
  assert.equal([...html.matchAll(/>1:00</g)].length, 1);
});

test("week calendar: open over midnight, and all night", () => {
  const night = drawWeek({
    bookings: [],
    hours: [{ day: 5, from: "18:00", to: "02:00" }],
  });
  assert.match(night, />0:00</);
  assert.match(night, />23:00</);
  const always = drawWeek({
    bookings: [],
    hours: [1, 2, 3, 4, 5, 6, 7].map((each) => ({
      day: each,
      from: "00:00",
      to: "24:00",
    })),
  });
  assert.doesNotMatch(always, /Closed/);
});

test("week calendar: short ones, backward ones and whole days", () => {
  const short = drawWeek({
    bookings: [visit("2027-10-07T09:00", "2027-10-07T09:05")],
  });
  assert.equal(getBoxes(short)[0].height, 24);
  const said = [];
  const { warn } = console;
  console.warn = (words) => said.push(words);
  try {
    const wrong = drawWeek({
      bookings: [
        visit("2027-10-07T09:00", "2027-10-07T08:00"),
        visit("2027-10-07T10:00Z", "2027-10-07T11:00Z", { title: "Zone" }),
        visit("soon", "later", { title: "Never" }),
      ],
    });
    assert.equal(getBoxes(wrong)[0].height, 28);
    assert.match(wrong, /9:00, end missing/);
    assert.doesNotMatch(wrong, /NaN/);
  } finally {
    console.warn = warn;
  }
  assert.equal(said.length, 3, said.join("\n"));
  const whole = drawWeek({
    bookings: [visit("2027-10-07", "2027-10-08", { title: "Van away" })],
  });
  assert.deepEqual(
    getDays(whole).map((each) => each.length),
    [0, 0, 0, 1, 1, 0, 0],
  );
  assert.match(whole, /Van away, all day/);
});

/** Without the warnings, which are for the developer. */
const quietly = (run) => {
  const { warn } = console;
  console.warn = () => {};
  try {
    return run();
  } finally {
    console.warn = warn;
  }
};

test("week calendar: what has no time that can be read is named and not left out", () => {
  quietly(() => {
    const texts = [
      "",
      null,
      "2027-02-30T09:00",
      "2027-10-07T25:00",
      "2027-10-07T9",
      "2027-10-07 nine",
      "07/10/2027 09:00",
    ];
    for (const text of texts) {
      const html = drawWeek({
        week: "2027-10-04",
        bookings: [visit(text, "2027-10-07T10:00", { title: "Lost one" })],
      });
      assert.match(
        toText(html),
        /One booking has no time that can be read: .*Lost one/,
        String(text),
      );
      assert.match(html, /<button[^>]*>[^<]*<span[^>]*>Lost one/);
      assert.equal(getDays(html).flat().length, 0, String(text));
      // Nobody knows if it is on one of these days.
      assert.doesNotMatch(html, /Nothing on/);
    }
    const two = drawWeek({
      bookings: [
        visit("", "", { title: "One" }),
        visit("x", "y", { title: "Two" }),
      ],
    });
    assert.match(toText(two), /Two bookings have no time that can be read:/);
    // One digit for the hour is still a time.
    const short = drawWeek({
      bookings: [visit("2027-10-07T9:00", "2027-10-07T10:00")],
    });
    assert.match(short, /9:00 to 10:00/);
  });
  assert.doesNotMatch(drawWeek(), /can be read/);
});

test("week calendar: an end that is missing isn't made up", () => {
  quietly(() => {
    for (const end of [null, "", "2027-10-07T23:00", "2027-10-07T01:00"]) {
      const html = drawWeek({ bookings: [visit("2027-10-07T23:00", end)] });
      assert.match(html, /23:00, end missing/, String(end));
      assert.doesNotMatch(html, /23:30|to 1:00/);
      assert.equal(getDays(html).flat().length, 1, "on its own day only");
    }
    assert.match(
      drawWeek({ bookings: [visit("2027-10-07", "")] }),
      /all day, end missing/,
    );
  });
});

test("week calendar: a clock, a week or hours that can't be read don't break the page", () => {
  quietly(() => {
    for (const now of ["", "soon", "2027-13-45T10:00", null]) {
      const html = drawWeek({ now });
      assert.doesNotMatch(html, /NaN|Invalid/, String(now));
      assert.match(html, /4 to 10 October/, "the week of the first booking");
      assert.doesNotMatch(html, /, today|>Today</);
      const none = drawWeek({ now, bookings: [] });
      assert.match(none, /no date for today/);
      assert.doesNotMatch(none, /1970|NaN/);
    }
    assert.match(drawWeek({ week: "next" }), /4 to 10 October/);
    assert.doesNotMatch(drawWeek({ day: "next" }), /NaN/);
    const early = drawWeek({
      hours: [{ day: 4, from: "9:00", to: "17:00" }],
      bookings: [],
    });
    assert.match(early, />16:00</);
    assert.doesNotMatch(early, /NaN|>8:00</);
    // It would be wrong to say that it's closed.
    const wrong = drawWeek({
      hours: [
        { day: 4, from: "nine", to: "17:00" },
        { day: 5, from: "08:00", to: "17:00" },
      ],
    });
    assert.doesNotMatch(wrong, /NaN/);
    assert.equal(wrong.match(/>Closed</g).length, 5);
  });
});

test("week calendar: at the same time two stand side by side, the rest are counted", () => {
  const html = drawWeek({
    bookings: Array.from({ length: 8 }, (_, at) =>
      visit("2027-10-07T09:00", "2027-10-07T10:00", {
        title: `Visit ${at + 1}`,
      }),
    ),
  });
  assert.match(html, />6 more</);
  assert.match(html, />5 more</);
  // Everyone can be found, also those who don't fit.
  for (let at = 1; at <= 8; at++)
    assert.match(html, new RegExp(`Visit ${at}<`));
  // One after the other isn't at the same time.
  const row = drawWeek({
    bookings: [9, 10, 11].map((hour) =>
      visit(
        `2027-10-07T${String(hour).padStart(2, "0")}:00`,
        `2027-10-07T${hour + 1}:00`,
        { title: `At ${hour}` },
      ),
    ),
  });
  assert.doesNotMatch(row, / more</);
});

test("week calendar: without the figures it doesn't say the week is free", () => {
  const failed = drawWeek({ bookings: [], error: "The week didn’t load." });
  assert.match(failed, /The week didn’t load\./);
  assert.doesNotMatch(failed, /Nothing on|no bookings/);
  const loading = drawWeek({ bookings: [], loading: true });
  assert.match(loading, /aria-busy="true"/);
  assert.doesNotMatch(loading, /Nothing on|no bookings/);
  assert.match(drawWeek({ bookings: [] }), /Nothing on Friday\./);
});

test("week calendar: a holiday says why, and two hundred bookings are drawn", () => {
  assert.match(
    drawWeek({
      closedDays: [{ date: "2027-10-06", reason: "Wilf’s birthday" }],
    }),
    /Wilf’s birthday/,
  );
  const html = drawWeek({
    bookings: Array.from({ length: 200 }, (_, at) =>
      visit(
        `2027-10-0${4 + (at % 5)}T${String(8 + (at % 9)).padStart(2, "0")}:00`,
        `2027-10-0${4 + (at % 5)}T${String(9 + (at % 9)).padStart(2, "0")}:00`,
        { title: `Visit ${at}` },
      ),
    ),
  });
  assert.doesNotMatch(html, /NaN/);
});

const getHandles = (html) =>
  [...html.matchAll(/data-moving-handle="[^"]*" aria-label="([^"]*)"/g)].map(
    ([, name]) => name,
  );

test("sortable list: a list in its order, before any script", () => {
  const html = drawList({ after: "Then the assistant." });
  assert.match(html, /<ol aria-label="Who first"/);
  assert.match(
    toText(html),
    /1 Hattie Mobile .*2 Wilf Mobile .*3 Tariq Van .*4 The office Clinkerby .*Then the assistant\./,
  );
  assert.deepEqual(getHandles(html), [
    "Move Hattie",
    "Move Wilf",
    "Move Tariq",
    "Move The office",
  ]);
});

test("sortable list: no handle where there is nothing to move", () => {
  const one = [{ id: "a", name: "Hattie" }];
  assert.deepEqual(getHandles(drawList({ items: one })), []);
  assert.deepEqual(getHandles(drawList({ disabled: true })), []);
  const locked = [...one, { id: "b", name: "Office", locked: "Always last" }];
  assert.deepEqual(getHandles(drawList({ items: locked })), ["Move Hattie"]);
  assert.match(drawList({ items: locked }), /Always last/);
  assert.match(drawList({ items: [] }), /Nothing here yet\./);
  const loading = drawList({ items: [], loading: true });
  assert.match(loading, /aria-busy="true"/);
  assert.doesNotMatch(loading, /Nothing here/);
});

test("board: columns are headings with lists, and nobody's price is zero", () => {
  const html = drawBoard();
  assert.equal(count(html, "<h3"), 5);
  assert.equal(count(html, "<ol"), 5);
  assert.match(html, /Imogen Rudd/);
  assert.doesNotMatch(html, /£0/);
  assert.equal(getHandles(html).length, 10);
  const none = drawBoard({ cards: [] });
  assert.equal(count(none, "Nothing here."), 5);
  assert.doesNotMatch(drawBoard({ cards: [], loading: true }), /Nothing here/);
  assert.match(drawBoard({ columns: [] }), />Jobs</);
});

test("board: a count and a sum for what isn't all there", () => {
  const html = drawBoard({
    columns: [
      {
        id: "paid",
        name: "Paid",
        count: 400,
        total: "£380 so far",
        hasMore: true,
      },
    ],
    onMore: async () => {},
  });
  assert.match(html, /400 cards/);
  assert.match(html, /£380 so far/);
  assert.match(html, /Show more/);
});
