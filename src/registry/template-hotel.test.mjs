import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

const folder = "../templates/small-hotel";
const install = `${folder}/install`;
const { hotel } = await import(`${install}/lib/hotel.ts`);
const { getTides } = await import(`${install}/lib/tides.ts`);
const { readStay } = await import(`${install}/lib/stay.ts`);
const { getClosedNights, getToday, isDay, nightProblems } =
  await import("../templates/shared/lib/nights.ts");
const { trapField } = await import("../templates/shared/lib/trap.ts");

const { NODE_ENV } = process.env;
afterEach(() => {
  mock.restoreAll();
  delete process.env.REQUEST_URL;
  delete process.env.NEWSLETTER_URL;
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = NODE_ENV;
});

const names = {
  home: "HomePage",
  rooms: "RoomsPage",
  room: "RoomPage",
  kitchen: "KitchenPage",
  "getting-here": "GettingHerePage",
  book: "BookPage",
  answer: "AnswerPage",
  "not-found": "NotFoundPage",
};
const code = bundle(
  `
  import { renderToString } from "react-dom/server";
  ${Object.entries(names)
    .map(
      ([file, name]) =>
        `import { ${name} } from "@/templates/small-hotel/install/components/site/${file}-page";`,
    )
    .join("\n")}
  globalThis.hotelPages = {
    ${Object.values(names)
      .map(
        (name) => `${name}: (props) => renderToString(<${name} {...props} />)`,
      )
      .join(",\n")}
  };
`,
  {
    "next/image": `export default function Image({ src, alt }) {
      return <img src={src} alt={alt} />;
    }`,
    "next/link": `export default function Link(props) {
      return <a {...props} />;
    }`,
  },
);
new Function("require", code)(createRequire(import.meta.url));
const pages = globalThis.hotelPages;
const strip = (html) => html.replaceAll("<!-- -->", "");
/** What people read or hear, without the code round it. */
const toText = (html) =>
  [
    strip(html).replaceAll(/<[^>]*>/g, "\n"),
    ...[...html.matchAll(/(?:alt|aria-label|title)="([^"]*)"/g)].map(
      ([, text]) => text,
    ),
  ].join("\n");

const today = "2027-06-11";
const now = `${today}T15:20+01:00`;
const onSend = async () => ({ sent: true });

/** Every page, by its path. */
function renderAll(hotel, more = {}) {
  const all = { hotel, ...more };
  return {
    "/": pages.HomePage(all),
    "/rooms": pages.RoomsPage(all),
    ...Object.fromEntries(
      hotel.rooms
        .filter(({ page, photos }) => page && photos?.length)
        .map((room) => [
          `/rooms/${room.slug}`,
          pages.RoomPage({ ...all, room }),
        ]),
    ),
    "/kitchen": pages.KitchenPage(all),
    "/getting-here": pages.GettingHerePage(all),
    ...(hotel.booking.kind === "request" && {
      "/book": pages.BookPage({
        ...all,
        today,
        stay: { arrive: today, leave: "2027-06-13", guests: 2, room: "5" },
        onSend,
        action: "/book/send",
      }),
    }),
    "/book/sent": pages.AnswerPage({ ...all, about: "book", sent: true }),
    "/book/not-sent": pages.AnswerPage({ ...all, about: "book", sent: false }),
    ...Object.fromEntries(
      nightProblems.map((why) => [
        `/book/not-sent-${why}`,
        pages.AnswerPage({ ...all, about: "book", sent: false, why }),
      ]),
    ),
    "/letter/sent": pages.AnswerPage({ ...all, about: "letter", sent: true }),
    "/letter/not-sent": pages.AnswerPage({
      ...all,
      about: "letter",
      sent: false,
    }),
    "/404": pages.NotFoundPage(all),
  };
}

/** What nobody told the site. */
const claims =
  /\b(free|available|availability|vacan\w*|only (one|two|\d+) left|last (one|room)|taken|fully booked|is full|sold out|is yours)\b/i;

/* The two that matter most. */

test("no page says or implies that a room is free or taken", () => {
  const closed = { ...hotel, closed: [{ from: today, until: "2027-06-12" }] };
  for (const one of [hotel, closed]) {
    for (const [path, html] of Object.entries(renderAll({ ...one, now }))) {
      assert.doesNotMatch(toText(html), claims, path);
    }
  }
});

test("the answer says first that nothing is booked, and then when Maud writes", () => {
  const { sent, sentPage } = hotel.copy.book;
  assert.match(sent, /\. Nothing is booked yet\. She writes back \{when\}\.$/);
  assert.match(sentPage, /Nothing is booked yet\./);
  for (const [path, html] of Object.entries(renderAll({ ...hotel, now }))) {
    assert.doesNotMatch(toText(html), /booked until/, path);
  }
});

test("made-up tide times aren't in a production build, and nothing turns them on", () => {
  const times = hotel.tides.times.map(({ time }) => time.slice(11));
  assert.equal(hotel.tides.source, "made-up");
  assert.ok(times.length > 3);

  process.env.NODE_ENV = "development";
  assert.equal(getTides(hotel), hotel.tides);
  assert.match(renderAll({ ...hotel, now })["/"], /16:17/);

  process.env.NODE_ENV = "production";
  process.env.NEWSLETTER_URL = "https://forms.example/letter";
  assert.equal(getTides(hotel), undefined);
  for (const [path, html] of Object.entries(renderAll({ ...hotel, now }))) {
    for (const time of times)
      assert.ok(!html.includes(time), `${path} ${time}`);
    assert.doesNotMatch(
      toText(html),
      /Low water|low water \d|small times|mud walk/,
      path,
    );
  }

  // Only Magpie hands them in from outside.
  const app = new URL(`${install}/app/`, import.meta.url);
  for (const file of readdirSync(app, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue;
    const text = readFileSync(new URL(file.replaceAll("\\", "/"), app), "utf8");
    assert.doesNotMatch(text, /demo|getTides|\.tides/, file);
  }
});

test("the letter is on the home page and the kitchen's, with somewhere to send it", () => {
  process.env.NODE_ENV = "production";
  assert.doesNotMatch(renderAll(hotel)["/kitchen"], /type="email"/);
  process.env.NEWSLETTER_URL = "https://forms.example/letter";
  for (const [path, html] of Object.entries(renderAll(hotel))) {
    const hasLetter = path === "/" || path === "/kitchen";
    assert.equal(html.includes('action="/letter/send"'), hasLetter, path);
    if (!hasLetter) continue;
    assert.match(
      html,
      new RegExp(`<input[^>]*data-trap[^>]*name="${trapField}"`),
    );
  }
});

test("no file for the browser reads the whole hotel or its tides", () => {
  const root = new URL(`${install}/`, import.meta.url);
  let count = 0;
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue;
    const text = readFileSync(
      new URL(file.replaceAll("\\", "/"), root),
      "utf8",
    );
    if (!text.startsWith('"use client"')) continue;
    count++;
    assert.doesNotMatch(text, /lib\/(hotel|tide-table)"/, file);
  }
  assert.ok(count >= 3);
});

/* The nights in an address. */

const { getBookingAddress } = await import(`${install}/lib/booking.ts`);

test("nights that make no sense are dropped, and the rest stays", () => {
  const read = (search) => readStay(search, hotel, today);
  const nights = { arrive: "2027-06-18", leave: "2027-06-20" };
  assert.deepEqual(read({ ...nights, guests: "3", room: "7" }), {
    ...nights,
    guests: 3,
    room: "7",
  });
  const none = { guests: undefined, room: undefined };
  for (const wrong of [
    {},
    { arrive: nights.arrive },
    { arrive: "2027-06-10", leave: "2027-06-12" },
    { arrive: "2027-06-20", leave: "2027-06-18" },
    { arrive: "2027-06-18", leave: "2027-06-18" },
    { arrive: "2027-06-31", leave: "2027-07-02" },
    { arrive: "2027-06-18", leave: "2027-07-17" },
    { arrive: "tomorrow", leave: "2027-06-20" },
    { arrive: ["2027-06-18", "2027-06-19"], leave: "2027-06-20" },
    { arrive: "02027-06-18", leave: "2027-06-20" },
    { guests: "0" },
    { guests: "5" },
    { guests: "2.5" },
    { room: "10" },
    { room: "https://elsewhere.example" },
  ]) {
    assert.deepEqual(read(wrong), none, JSON.stringify(wrong));
  }
  assert.equal(read({ arrive: today, leave: "2027-07-09" }).arrive, today);
  assert.equal(isDay("2028-02-29"), true);
  assert.equal(isDay("2027-02-29"), false);
});

test("today is the day at the hotel, also when the server is elsewhere", () => {
  const at = (now, timeZone = "Europe/London") => getToday({ now, timeZone });
  assert.equal(at("2027-06-11T23:30Z"), "2027-06-12");
  assert.equal(at("2027-01-11T23:30Z"), "2027-01-11");
  assert.equal(at("2027-06-11T12:30Z", "Pacific/Auckland"), "2027-06-12");
});

test("closed nights are all of them, first and last", () => {
  const closed = [{ from: "2027-12-30", until: "2028-01-01" }];
  assert.deepEqual(getClosedNights({ closed }), [
    "2027-12-30",
    "2027-12-31",
    "2028-01-01",
  ]);
  assert.deepEqual(getClosedNights({}), []);
  const html = pages.BookPage({
    hotel: { ...hotel, closed: [{ from: today, until: today }] },
    today,
    stay: { arrive: today, leave: "2027-06-13", room: "5" },
    onSend,
  });
  assert.match(html, /We’re closed for some of those nights\./);
  assert.match(html, /11 June, arrive, closed/);
});

const engine = {
  kind: "engine",
  address: "https://rooms.example/h/tide",
  withNights:
    "https://rooms.example/h/tide?from={arrive}&to={leave}&n={nights}&adults={guests}",
};
const stay = { arrive: "2027-06-18", leave: "2027-06-20", guests: 3 };

test("a booking system gets the nights, after a ? and after a #", () => {
  assert.equal(
    getBookingAddress(engine, stay),
    "https://rooms.example/h/tide?from=2027-06-18&to=2027-06-20&n=2&adults=3",
  );
  assert.equal(
    getBookingAddress(
      { ...engine, withNights: "https://a.example/#/find?arrive={arrive}" },
      stay,
    ),
    "https://a.example/#/find?arrive=2027-06-18",
  );
  const write = (dateFormat) =>
    new URL(
      getBookingAddress({ ...engine, dateFormat }, stay),
    ).searchParams.get("from");
  assert.equal(write("YYYY-MM-DD"), "2027-06-18");
  assert.equal(write("DD/MM/YYYY"), "18/06/2027");
  assert.equal(write("MM/DD/YYYY"), "06/18/2027");
});

test("without nights it opens the start, and a room its own page", () => {
  assert.equal(getBookingAddress(engine, { guests: 2 }), engine.address);
  const { withNights, ...plain } = engine;
  assert.ok(withNights);
  assert.equal(getBookingAddress(plain, stay), engine.address);
  // "Any room" is no room of its own.
  const any = readStay({ room: "any" }, hotel, today);
  assert.equal(any.room, undefined);
  assert.equal(getBookingAddress(engine, any), engine.address);
  const room = { bookingAddress: { address: "https://rooms.example/r/5" } };
  assert.equal(
    getBookingAddress(engine, stay, room),
    room.bookingAddress.address,
  );
});

test("no address of /book leads anywhere but to the booking system", () => {
  const bad = [
    "https://elsewhere.example",
    "//elsewhere.example",
    "{leave}@elsewhere.example",
    "2027-06-18&next=//elsewhere.example",
    "javascript:alert(1)",
    "2027-06-18\r\nLocation: https://elsewhere.example",
  ];
  for (const key of ["arrive", "leave", "guests", "room", "address"]) {
    for (const text of bad) {
      const asked = { ...stay, guests: "3", [key]: text };
      const read = readStay(asked, hotel, today);
      const to = getBookingAddress(engine, read);
      assert.ok(to.startsWith(engine.address), to);
      assert.doesNotMatch(to, /elsewhere|javascript|[\r\n]/);
    }
  }
});

/* The question. */

const { sendRequest } = await import(`${install}/lib/send-request.ts`);
const { getRingBack, isOpen } = await import("../templates/shared/lib/site.ts");
const later = (days) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

function fill(changes = {}) {
  const form = new FormData();
  const all = {
    arrive: later(20),
    leave: later(22),
    guests: "2",
    room: "5",
    name: "Ada Penrose",
    email: "ada@penrose.example",
    ...changes,
  };
  for (const [key, value] of Object.entries(all)) form.set(key, value);
  return form;
}

test("it posts the nights, the room and who asks, and nothing else", async () => {
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  const form = fill({ card: "4242 4242 4242 4242" });
  assert.deepEqual(await sendRequest(form), { sent: true });
  const [url, { body, method }] = fetched.mock.calls[0].arguments;
  assert.equal(url, process.env.REQUEST_URL);
  assert.equal(method, "POST");
  assert.deepEqual(Object.fromEntries(body), {
    arrive: later(20),
    leave: later(22),
    nights: "2",
    room: "Room 5",
    guests: "2",
    name: "Ada Penrose",
    email: "ada@penrose.example",
  });
});

test("it says so when nobody will read it", async () => {
  mock.method(console, "error", () => {});
  process.env.NODE_ENV = "production";
  assert.deepEqual(await sendRequest(fill()), { sent: false });
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const fetched = mock.method(globalThis, "fetch", async () => ({
    ok: false,
    status: 500,
  }));
  assert.deepEqual(await sendRequest(fill()), { sent: false });
  assert.equal(fetched.mock.callCount(), 1);
});

test("a filled in hidden field sends nothing and isn't called sent", async () => {
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const send = mock.method(globalThis, "fetch", async () => new Response());
  const form = fill();
  form.set(trapField, "https://cheap.example");
  assert.deepEqual(await sendRequest(form), { sent: false });
  assert.equal(send.mock.callCount(), 0);
});

test("what can't be right isn't sent", async () => {
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  for (const wrong of [
    { leave: later(20) },
    { arrive: "" },
    { guests: "9" },
    { room: "12" },
    { room: "anything" },
    { name: " " },
    { name: "x".repeat(201) },
    { email: "ada@penrose" },
    { email: "ada@penrose.example\nBcc: all@example.com" },
  ]) {
    assert.deepEqual(await sendRequest(fill(wrong)), { sent: false });
  }
  assert.equal(fetched.mock.callCount(), 0);
});

test("nights the house can't take aren't sent, and the answer says why", async (t) => {
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  const closed = [{ from: later(30), until: later(31) }];
  Object.assign(hotel, { minNights: 2, closed });
  t.after(() => {
    delete hotel.minNights;
    delete hotel.closed;
  });
  const ask = (arrive, leave) => sendRequest(fill({ arrive, leave }));

  assert.deepEqual(await ask(later(20), later(21)), {
    sent: false,
    why: "too-short",
  });
  for (const [arrive, leave] of [
    [29, 31],
    [31, 33],
    [28, 40],
  ]) {
    assert.deepEqual(await ask(later(arrive), later(leave)), {
      sent: false,
      why: "closed",
    });
  }
  assert.deepEqual(await ask(later(-3), later(4)), {
    sent: false,
    why: "over",
    today: getToday(hotel),
  });
  assert.equal(fetched.mock.callCount(), 0);

  // The day after the last night before it, and the first one after it.
  assert.deepEqual(await ask(later(28), later(30)), { sent: true });
  assert.deepEqual(await ask(later(32), later(34)), { sent: true });
});

test("without scripts the page it leads to says why, with nothing about who asked", async () => {
  const { POST } = await import(`${install}/app/book/send/route.ts`);
  const { headers } = await POST(
    new Request("https://hotel.example/book/send", {
      method: "POST",
      body: fill({ arrive: later(-3) }),
    }),
  );
  assert.equal(headers.get("location"), "/book/not-sent-over");

  const all = renderAll({ ...hotel, minNights: 2 });
  for (const [why, line] of [
    ["too-short", /2 nights or more, so go back and pick a later day to leave/],
    ["closed", /closed for some of those nights, so go back and pick others/],
    ["over", /is over, so go back and pick a later one/],
  ]) {
    assert.match(toText(all[`/book/not-sent-${why}`]), line);
  }
});

test("too few nights in the address are said on the page, in the hotel's words", () => {
  const html = pages.BookPage({
    hotel: { ...hotel, minNights: 2 },
    today,
    stay: { arrive: today, leave: "2027-06-12" },
    onSend,
  });
  assert.match(html, /for 2 nights or more\. Pick a later day to leave\./);
});

test("somebody can ask without picking a room, and it is sent as that", async () => {
  process.env.REQUEST_URL = "https://forms.example/hotel";
  const fetched = mock.method(globalThis, "fetch", async () => ({ ok: true }));
  const ask = async (changes) => {
    const answer = await sendRequest(fill(changes));
    const body = fetched.mock.calls.at(-1)?.arguments[1].body;
    return answer.sent ? body.get("room") : undefined;
  };
  assert.equal(await ask({ room: "any" }), "Any room");
  assert.equal(await ask({ room: "two", guests: "4" }), "Two rooms");
  // Without scripts the choice for two rooms can't come up by itself.
  assert.equal(await ask({ room: "any", guests: "4" }), "Two rooms");
});

test("any room comes first, with the lowest and the highest price", () => {
  const show = (stay) =>
    strip(pages.BookPage({ hotel, today, stay, onSend, action: "/send" }));
  const html = show({});
  const inputs = html.match(/<input[^>]*name="room"[^>]*>/g);
  assert.equal(inputs.length, hotel.rooms.length + 1);
  assert.match(inputs[0], /value="any"/);
  assert.match(inputs[0], /checked/);
  assert.match(html, /Any room<[^£]*£145 to £210 a night/);
  assert.match(html, /Ask Maud for any room</);

  // Without scripts the button and the price can't follow another choice.
  assert.match(html, /hidden noscript:inline">Ask Maud</);
  assert.match(
    html,
    /<p class="[^"]*noscript:hidden[^"]*"><span[^>]*>(£|Pick)/,
  );

  // A total would be a guess.
  const stay = { arrive: today, leave: "2027-06-13" };
  assert.doesNotMatch(show(stay), /£(290|420)\b/);

  // Too many for one room can ask for two.
  const four = show({ ...stay, guests: 4 });
  assert.match(four, /Two rooms<[^£]*£290 to £405 a night/);
  assert.match(four, /Ask Maud for two rooms</);
});

test("from a room's page only that room is there, and the others without scripts", () => {
  const stay = { room: "5" };
  const html = strip(pages.BookPage({ hotel, today, stay, onSend }));
  assert.match(html, /Maud looks in the book for Room 5\./);
  assert.match(html, /<button[^>]*>(?:<[^>]*>)*Change room</);
  const rows = html.match(
    /<label class="[^"]*"[^>]*>(?=<span class="[^"]*aspect-square)/g,
  );
  assert.equal(rows.length, hotel.rooms.length + 1);
  const hidden = rows.filter((row) => /[ "]hidden[ "]/.test(row));
  assert.equal(hidden.length, hotel.rooms.length);
  for (const row of hidden) assert.match(row, /noscript:grid/);
});

test("the form posts, so no name or address gets into a link", () => {
  const html = strip(renderAll(hotel)["/book"]);
  const [form] = html.match(/<form [^>]*>/);
  assert.match(form, /action="\/book\/send"/);
  assert.match(form, /method="post"/);
  assert.match(
    html,
    new RegExp(`<input[^>]*data-trap[^>]*name="${trapField}"`),
  );
  assert.match(html, /This is a question, not a booking\./);
  // The nights from the address are in it before any script.
  assert.match(html, /name="arrive"[^>]*value="2027-06-11"/);
  assert.match(html, /name="leave"[^>]*value="2027-06-13"/);
  const [chosen] = html.match(/<input[^>]*name="room"[^>]*checked[^>]*>/);
  assert.match(chosen, /value="5"/);
});

test("the desk and the answer say the same at every hour", () => {
  for (let hour = 0; hour < 24; hour++) {
    const now = `${today}T${String(hour).padStart(2, "0")}:40+01:00`;
    const at = { ...hotel, now };
    const open = isOpen(at, new Date(now));
    assert.equal(open, hour >= 8 && hour < 21, now);
    const when = getRingBack(at, new Date(now));
    assert.equal(
      when,
      hour < 20 ? "before 21:00" : "tomorrow before 10:00",
      now,
    );
    const strips = toText(pages.KitchenPage({ hotel: at }));
    assert.match(
      strips,
      open ? /at the desk until 21:00\./ : /The desk opens at 08:00\./,
    );
  }
});

/* The water. */

const { getWater } = await import(`${install}/lib/tides.ts`);

test("a day that isn't in the table has no time", () => {
  const water = getWater(hotel.tides, "2027-06-11T15:20");
  assert.equal(water.low, "16:17");
  assert.equal(water.note, "The mud walk is open from three until six.");
  assert.equal(getWater(hotel.tides, "2027-06-11T17:00").low, undefined);
  assert.equal(getWater(hotel.tides, "2027-09-01T10:00"), undefined);
  assert.equal(getWater(hotel.tides, "2027-06-04T23:59"), undefined);
  const html = toText(
    pages.HomePage({ hotel: { ...hotel, now: "2027-09-01T10:00+01:00" } }),
  );
  assert.match(html, /Ask at the desk about today’s water\./);
  assert.doesNotMatch(html, /Low water/);
});

test("the table is in order, with real days and hours", () => {
  const { times } = hotel.tides;
  assert.ok(times.length > 100);
  for (const [index, { time, type }] of times.entries()) {
    assert.match(time, /^2027-0[67]-\d\dT([01]\d|2[0-3]):[0-5]\d$/);
    if (index === 0) continue;
    assert.ok(time > times[index - 1].time, time);
    assert.notEqual(type, times[index - 1].type, time);
  }
});

/* Everything a visitor or a search engine reads. */

const { default: meta } = await import(`${folder}/meta.ts`);
const { searchTemplates } = await import("./search-templates.ts");
const { getPages } = await import(`${install}/lib/pages.ts`);
const { getHotelData } = await import(`${install}/lib/hotel-data.ts`);
const { getHotelChecks } = await import(`${install}/lib/leftovers.ts`);
const { formatPrice } = await import("../templates/shared/lib/site.ts");
const { getBusinessData, getLeftovers, toJsonLd } =
  await import("../templates/shared/lib/launch.ts");

function mapTexts(value, change) {
  if (typeof value === "string") return change(value);
  if (Array.isArray(value)) return value.map((one) => mapTexts(one, change));
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [key, mapTexts(one, change)]),
  );
}

test("the pages in meta.ts are the pages of the hotel", () => {
  assert.deepEqual(
    meta.demos[0].pages
      .map(({ path }) => path)
      .filter((path) => path !== "/404")
      .sort(),
    getPages(hotel)
      .map(({ path }) => path)
      .sort(),
  );
});

test("titles and descriptions fit in search results", () => {
  const { rooms, kitchen, gettingHere, book } = hotel.copy;
  const titles = [
    `${hotel.name} | ${hotel.what}`,
    ...[rooms, kitchen, gettingHere, book].map(
      ({ metaTitle }) => `${metaTitle} | ${hotel.name}`,
    ),
  ];
  for (const title of titles) assert.ok(title.length <= 64, title);
  for (const { description } of getPages(hotel)) {
    assert.ok(
      description.length >= 70 && description.length <= 160,
      `${description.length}: ${description}`,
    );
  }
});

test("every page has one h1, and no em dash or straight quote", () => {
  for (const [path, html] of Object.entries(renderAll({ ...hotel, now }))) {
    assert.equal(html.match(/<h1/g)?.length, 1, path);
  }
  mapTexts(hotel, (text) => {
    if (!/^(https?|tel):/.test(text)) assert.doesNotMatch(text, /—|['"]/);
    return text;
  });
});

test("the prices in the sentence are the lowest and the highest", () => {
  const amounts = hotel.rooms.map(({ price }) => price.amount);
  const show = (amount) => formatPrice(hotel, { amount });
  const [low, high] = [show(Math.min(...amounts)), show(Math.max(...amounts))];
  assert.ok(hotel.priceLine.startsWith(`${low} to ${high} `));
  assert.ok(hotel.copy.home.metaDescription.includes(`from ${low} `));
  for (const slug of hotel.homeRooms) {
    assert.ok(hotel.rooms.find((room) => room.slug === slug)?.photos, slug);
  }
});

test("another hotel has no word of the example on any page", () => {
  const other = mapTexts(hotel, (text) =>
    /^(https|tel):/.test(text) ||
    /^\d\d:\d\d$|^\d{4}-|^\d+$|^[A-Z][a-z]+day$/.test(text)
      ? text
      : text === text.toLowerCase()
        ? text
        : `Corran ${text.length}`,
  );
  other.email = "desk@corran.example";
  other.timeZone = hotel.timeZone;
  other.locale = hotel.locale;
  other.currency = hotel.currency;
  other.booking = hotel.booking;
  other.look = hotel.look;
  other.tides = undefined;
  other.answers = mapTexts(hotel.answers, () => "Corran is at the desk.");
  other.mapHref = "https://maps.example/";
  process.env.NODE_ENV = "production";
  for (const [path, html] of Object.entries(renderAll(other))) {
    assert.doesNotMatch(
      toText(html),
      /\b(tidewaiter|saltreath|maud|customs|ines|wyn|patience|low water|mud)\b/i,
      path,
    );
  }
});

test("without a dinner the kitchen is about breakfast", () => {
  const { dinner, ...inn } = hotel;
  assert.ok(dinner);
  const html = pages.KitchenPage({ hotel: { ...inn, now } });
  assert.match(html, /<h1[^>]*>Breakfast is until eleven\.</);
  assert.doesNotMatch(toText(html), /Dinner|\nKitchen\n/);
  assert.equal(getPages(inn)[5].title, "Breakfast");
});

test("inside Magpie every link stays in the preview", () => {
  const base = "/site/small-hotel";
  const all = renderAll({ ...hotel, base, now }, { demo: {} });
  for (const [path, html] of Object.entries(all)) {
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      assert.match(
        href,
        /^(\/site\/small-hotel(\/|$)|tel:|mailto:|#|https:\/\/www\.google\.com\/maps)/,
        path,
      );
    }
  }
});

test("a booking system has a bar only when it takes nights, and /book leads on", () => {
  const words = { ...hotel.copy, pickNights: "See free rooms" };
  const inn = { ...hotel, copy: words, booking: engine, now };
  const withBar = pages.HomePage({ hotel: inn });
  assert.match(withBar, /<form [^>]*action="\/book"/);
  assert.doesNotMatch(withBar, /method="post"/);
  const plain = { kind: "engine", address: engine.address };
  const without = pages.HomePage({ hotel: { ...inn, booking: plain } });
  assert.doesNotMatch(without, /<form/);
  assert.match(without, /href="\/book"[^>]*>See free rooms</);
  assert.ok(!getPages(inn).some(({ path }) => path === "/book"));
});

test("search data has the facts of the house, and nothing about nights", () => {
  const data = getBusinessData(hotel, getHotelData(hotel));
  assert.equal(data["@type"], "Hotel");
  assert.equal(data.checkinTime, "15:00");
  assert.equal(data.checkoutTime, "12:00");
  assert.equal(data.numberOfRooms, 9);
  assert.equal(data.petsAllowed, true);
  assert.equal(data.priceRange, "£145 to £210");
  assert.equal(data.telephone, "+441632960117");
  const text = toJsonLd(data);
  assert.doesNotMatch(text, /offer|availab|review|starRating|<|""/i);
  assert.match(
    toJsonLd(getHotelData({ ...hotel, stars: 4 })),
    /"ratingValue":4/,
  );
});

test("the build lists what is still from the example", () => {
  const list = (hotel) =>
    getLeftovers(hotel, {
      words: ["Tidewaiter", "Saltreath", "Maud", "Customs House"],
      checks: getHotelChecks(hotel),
    });
  const found = list(hotel);
  const hides = (part) => found.find(({ text }) => text.includes(part))?.hides;
  for (const part of [
    '"Tidewaiter"',
    '"Saltreath"',
    '"Maud"',
    '"Customs House"',
    "phone number",
    "postal code",
    "Unsplash",
    "What if we can’t come?",
  ]) {
    assert.equal(hides(part), true, part);
  }
  assert.equal(hides("Made-up tide times"), false);

  const real = {
    ...hotel,
    now: "2027-06-11T12:00Z",
    booking: { kind: "engine", address: "https://book.example/<id>" },
    tides: { source: { from: "the harbour", until: "2027-07-01" }, times: [] },
  };
  const texts = getHotelChecks(real).map(({ text }) => text);
  assert.ok(texts.some((text) => text.includes("<gap>")));
  assert.ok(texts.some((text) => text.includes("tide times end")));
  const long = { ...real.tides.source, until: "2028-01-01" };
  const times = [{ time: "2028-01-01T10:00", type: "low" }];
  assert.ok(
    !getHotelChecks({ ...real, tides: { source: long, times } }).some(
      ({ text }) => text.includes("tide times"),
    ),
  );
});

test("a search finds it by what it is for", () => {
  for (const query of ["hotel website", "guesthouse template"]) {
    assert.deepEqual(searchTemplates([meta], query).templates, [meta], query);
  }
});
