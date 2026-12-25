import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { fileURLToPath } from "node:url";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

const install = "../templates/local-business/install";
const { business } = await import(`${install}/lib/business.ts`);
const { wrenlow } =
  await import("../templates/local-business/demos/wrenlow.ts");
const shared = "../templates/shared";
const { fillTime, formatPhone, formatPrice, getReviews, getRingBack, isOpen } =
  await import(`${shared}/lib/site.ts`);
const { sendRequest } = await import(`${install}/lib/send-request.ts`);

const { NODE_ENV } = process.env;
afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  delete process.env.REQUEST_URL;
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = NODE_ENV;
});

const real = {
  quote: "They came when they said.",
  name: "A real person",
  detail: "Gutter, Mill Road",
  source: { where: "Google", allowedOn: "2026-12-01" },
};

test("a production build drops made-up reviews and keeps real ones", () => {
  const mixed = { ...business, reviews: [...business.reviews, real] };
  process.env.NODE_ENV = "production";
  assert.deepEqual(getReviews(business), []);
  assert.deepEqual(getReviews(mixed), [real]);
  process.env.NODE_ENV = "development";
  assert.equal(getReviews(mixed).length, business.reviews.length + 1);
});

const code = bundle(
  `
  import { renderToString } from "react-dom/server";
  import { HomePage } from "@/templates/local-business/install/components/site/home-page";
  import { ServicesPage } from "@/templates/local-business/install/components/site/services-page";
  import { ServicePage } from "@/templates/local-business/install/components/site/service-page";
  import { AboutPage } from "@/templates/local-business/install/components/site/about-page";
  import { NotFoundPage } from "@/templates/local-business/install/components/site/not-found-page";
  import { ContactPage } from "@/templates/local-business/install/components/site/contact-page";
  globalThis.pages = {
    home: (props) => renderToString(<HomePage {...props} />),
    services: (props) => renderToString(<ServicesPage {...props} />),
    service: (props) => renderToString(<ServicePage {...props} />),
    about: (props) => renderToString(<AboutPage {...props} />),
    notFound: (props) => renderToString(<NotFoundPage {...props} />),
    contact: (props) => renderToString(<ContactPage {...props} />),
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
const { pages } = globalThis;
const strip = (html) =>
  html.replaceAll("<!-- -->", "").replaceAll("\u00a0", " ");

test("no made-up review is in the HTML of a production build", () => {
  assert.ok(business.reviews.length > 0);
  const { quote } = business.reviews[0];
  process.env.NODE_ENV = "development";
  assert.ok(strip(pages.home({ business })).includes(quote));
  process.env.NODE_ENV = "production";
  const html = strip(pages.home({ business }));
  for (const { quote, name } of business.reviews) {
    assert.ok(!html.includes(quote), quote);
    assert.ok(!html.includes(name), name);
  }
  // The heading goes with them, and a real review brings it back.
  assert.ok(!html.includes(business.copy.home.reviewsTitle));
  assert.ok(
    strip(pages.home({ business: { ...business, reviews: [real] } })).includes(
      real.quote,
    ),
  );
});

test("only Magpie passes reviews in from outside", () => {
  const page = readFileSync(
    new URL(`${install}/app/page.tsx`, import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(page, /demoReviews/);
});

function makeForm(fields = {}) {
  const form = new FormData();
  const all = {
    town: business.area.places[0].name,
    name: "Dana Whitlow",
    phone: "(541) 555-0177",
    ...fields,
  };
  for (const [key, value] of Object.entries(all)) form.set(key, value);
  return form;
}

test("in production the form fails without an address to send to", async () => {
  process.env.NODE_ENV = "production";
  const error = mock.method(console, "error", () => {});
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  assert.deepEqual(await sendRequest(makeForm()), { sent: false });
  assert.equal(fetch.mock.callCount(), 0);
  const said = error.mock.calls.flatMap(({ arguments: words }) => words).join();
  assert.match(said, /REQUEST_URL/);
  assert.doesNotMatch(said, /Dana|0177/);
});

test("while developing it prints the request and says it was sent", async () => {
  process.env.NODE_ENV = "development";
  const info = mock.method(console, "info", () => {});
  assert.deepEqual(await sendRequest(makeForm()), { sent: true });
  assert.equal(info.mock.callCount(), 1);
});

test("it posts to the address, and says so when that fails", async () => {
  process.env.NODE_ENV = "production";
  process.env.REQUEST_URL = "https://forms.example/roof";
  mock.method(console, "error", () => {});
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  assert.deepEqual(await sendRequest(makeForm()), { sent: true });
  const [url, { method, body }] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://forms.example/roof");
  assert.equal(method, "POST");
  assert.equal(body.get("phone"), "(541) 555-0177");

  fetch.mock.mockImplementation(async () => new Response("", { status: 500 }));
  assert.deepEqual(await sendRequest(makeForm()), { sent: false });
  fetch.mock.mockImplementation(async () => {
    throw new Error("No answer");
  });
  assert.deepEqual(await sendRequest(makeForm()), { sent: false });
});

/** What a form service on this computer got, when it answers with `status`. */
async function postTo(status, location, send) {
  const got = [];
  const server = createServer((request, response) => {
    const parts = [];
    request.on("data", (part) => parts.push(part));
    request.on("end", () => {
      const body = Buffer.concat(parts).toString();
      got.push({ method: request.method, path: request.url, body });
      const isFirst = request.url === "/form";
      response.writeHead(isFirst ? status : 200, isFirst ? { location } : {});
      response.end();
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  process.env.REQUEST_URL = `http://127.0.0.1:${server.address().port}/form`;
  const answer = await send();
  server.closeAllConnections();
  server.close();
  return { got, answer };
}

test("a redirect that loses the form isn't a form that was sent", async () => {
  process.env.NODE_ENV = "production";
  const error = mock.method(console, "error", () => {});
  for (const status of [301, 302, 307, 308]) {
    error.mock.resetCalls();
    const { got, answer } = await postTo(
      status,
      "/form/?name=Dana%20Whitlow&phone=5415550177",
      () => sendRequest(makeForm()),
    );
    assert.deepEqual(answer, { sent: false }, `${status}`);
    // Nothing goes on to where it points, which can be another host.
    assert.deepEqual(
      got.map(({ method, path }) => `${method} ${path}`),
      ["POST /form"],
      `${status}`,
    );
    const said = error.mock.calls.flatMap(({ arguments: all }) => all).join();
    assert.match(said, /REQUEST_URL.*http:\/\/127\.0\.0\.1:\d+\/form\/( |$)/);
    assert.doesNotMatch(said, /Dana|0177/);
  }
  const lost = await postTo(302, "http://[", () => sendRequest(makeForm()));
  assert.deepEqual(lost.answer, { sent: false });
});

test("303 is how a form service says it has it", async () => {
  process.env.NODE_ENV = "production";
  for (const status of [200, 201, 204, 303]) {
    const { got, answer } = await postTo(status, "/thanks", () =>
      sendRequest(makeForm()),
    );
    assert.deepEqual(answer, { sent: true }, `${status}`);
    assert.equal(got.length, 1);
    assert.ok(got[0].body.includes("Dana Whitlow"));
  }
});

const { trapField } = await import(`${shared}/lib/trap.ts`);
const { POST } = await import(`${install}/app/contact/send/route.ts`);

/** A form as a browser sends it. */
async function toRequest(form, headers = {}) {
  const encoded = new Response(form);
  const body = Buffer.from(await encoded.arrayBuffer());
  return new Request("https://roof.example/contact/send", {
    method: "POST",
    body,
    headers: {
      "Content-Type": encoded.headers.get("content-type"),
      ...headers,
    },
  });
}

test("a form that is too large is refused before it is read", async () => {
  process.env.NODE_ENV = "production";
  process.env.REQUEST_URL = "https://forms.example/roof";
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  const post = async (request) => (await POST(request)).headers.get("location");
  const normal = await toRequest(makeForm(), { "Content-Length": "500" });
  assert.equal(await post(normal), "/contact/sent");
  // Without the header, as in a request that comes in pieces.
  assert.equal(await post(await toRequest(makeForm())), "/contact/sent");
  assert.equal(fetch.mock.callCount(), 2);

  const large = await toRequest(makeForm(), { "Content-Length": "27000000" });
  assert.equal(await post(large), "/contact/not-sent");
  assert.equal(large.bodyUsed, false);

  let read = 0;
  const endless = new Request("https://roof.example/contact/send", {
    method: "POST",
    duplex: "half",
    headers: { "Content-Type": "multipart/form-data; boundary=x" },
    body: new ReadableStream({
      pull(controller) {
        read += 1_000_000;
        if (read > 60_000_000) controller.close();
        else controller.enqueue(new Uint8Array(1_000_000));
      },
    }),
  });
  assert.equal(await post(endless), "/contact/not-sent");
  assert.ok(read < 30_000_000, `${read}`);
  assert.equal(fetch.mock.callCount(), 2);
});

test("a filled hidden field sends nothing, and never says that it did", async () => {
  process.env.NODE_ENV = "production";
  process.env.REQUEST_URL = "https://forms.example/roof";
  const info = mock.method(console, "info", () => {});
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  const form = () => makeForm({ [trapField]: "https://pills.example" });
  // It can be a person whose browser filled it in. They get the number to ring.
  assert.deepEqual(await sendRequest(form()), { sent: false });
  assert.match(info.mock.calls[0].arguments[0], /probably by a bot/);
  const { headers } = await POST(await toRequest(form()));
  assert.equal(headers.get("location"), "/contact/not-sent");
  assert.equal(fetch.mock.callCount(), 0);
  // An empty one is a person, and the field itself isn't sent along.
  await sendRequest(makeForm({ [trapField]: "" }));
  assert.equal(fetch.mock.calls[0].arguments[1].body.has(trapField), false);

  const html = pages.contact({ business, onSend: async () => ({}) });
  const [box] = html.match(/<div aria-hidden="true"[^>]*><label[^]*?<\/div>/);
  assert.ok(box.includes(`name="${trapField}"`));
  // Nothing that a browser or a password manager would look for.
  assert.doesNotMatch(
    `${trapField} ${box.replaceAll(/<[^>]*>/g, "")}`,
    /web|site|url|name|mail|company|organi|phone|tel|address|title|user|pass/i,
  );
  for (const mark of ["1p-ignore", 'lpignore="true"', "bwignore"]) {
    assert.ok(box.includes(`data-${mark}`), mark);
  }
  assert.match(box, /tabindex="-1"/i);
  assert.match(box, /autocomplete="off"/i);
  assert.doesNotMatch(box, /display:none|type="hidden"|required/);
});

test("it checks the town, the name, the number and the photo again", async () => {
  process.env.NODE_ENV = "production";
  process.env.REQUEST_URL = "https://forms.example/roof";
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  for (const wrong of [
    { town: "Atlantis" },
    { name: " " },
    { phone: "12" },
    { phone: "5".repeat(200) },
    { photo: new File(["x"], "a.html", { type: "text/html" }) },
  ]) {
    assert.deepEqual(await sendRequest(makeForm(wrong)), { sent: false });
  }
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(await sendRequest(makeForm({ town: "elsewhere" })), {
    sent: true,
  });
});

test("what was picked in the price list is sent along, by its name", async () => {
  process.env.NODE_ENV = "production";
  process.env.REQUEST_URL = "https://forms.example/roof";
  const fetch = mock.method(globalThis, "fetch", async () => new Response());
  const post = async (about) => {
    await sendRequest(makeForm({ about }));
    return fetch.mock.calls.at(-1).arguments[1].body.get("about");
  };
  assert.equal(await post("metal"), "Metal roof");
  assert.equal(
    await post("ceiling-stain"),
    "A brown ring on the bedroom ceiling",
  );
  assert.equal(await post("<b>anything</b>"), null);
  const html = strip(pages.services({ business }));
  assert.match(html, /href="\/contact\?about=metal#request"/);
});

test("a photo leads to the form, and the number on the 404 page can be pressed", () => {
  const home = pages.home({ business });
  assert.match(home, /<main[^]*href="\/contact#photo"[^]*<\/main>/);
  const form = pages.contact({ business, onSend: async () => ({}) });
  for (const id of ["photo", "request"]) assert.ok(form.includes(`id="${id}"`));
  const [main] = pages.notFound({ business }).match(/<main[^]*<\/main>/);
  assert.ok(main.includes(`href="${business.phone.href}"`));
});

test("a visitor's number is written like the number of the business", () => {
  const write = (number, phone = business.phone) =>
    formatPhone(phone, number)
      .replaceAll("\u00a0", " ")
      .replaceAll("\u2060", "");
  for (const typed of ["5415550177", "+1 541 555 0177", "541.555.0177"]) {
    assert.equal(write(typed), "(541) 555-0177");
  }
  assert.equal(write("+44 1632 960123"), "+44 1632 960123");
  const british = { label: "01632 960123", href: "tel:+441632960123" };
  assert.equal(write("01632960555", british), "01632 960555");
});

test("the hero doesn't promise a time that the form can't keep", () => {
  for (const { copy } of [business, wrenlow]) {
    assert.doesNotMatch(copy.home.description, /same day|today|tonight|hour/i);
  }
});

/** In Marrow Creek, where it is winter time. */
const at = (time) => new Date(`2026-12-${time}:00-08:00`);

test("it says when they ring back, by the hour where the business is", () => {
  const ring = (time) => getRingBack(business, at(time));
  // The 21st is a Monday.
  assert.equal(ring("21T09:00"), "before 5");
  assert.equal(ring("21T15:59"), "before 5");
  assert.equal(ring("21T16:00"), "tomorrow before 9");
  assert.equal(ring("21T23:30"), "tomorrow before 9");
  assert.equal(ring("25T15:59"), "before 5");
  assert.equal(ring("25T16:00"), "on Monday before 9");
  assert.equal(ring("26T10:00"), "on Monday before 9");
  assert.equal(ring("27T10:00"), "tomorrow before 9");
});

test("it is open from seven to five on workdays", () => {
  const open = (time) => isOpen(business, at(time));
  assert.equal(open("21T06:59"), false);
  assert.equal(open("21T07:00"), true);
  assert.equal(open("21T16:59"), true);
  assert.equal(open("21T17:00"), false);
  assert.equal(open("26T10:00"), false);
});

/** Shut earlier on Saturday, and on two days that it would be open. */
const short = {
  ...business,
  hours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "16:00",
    },
    { days: ["Saturday"], opens: "09:00", closes: "13:00" },
  ],
  closedOn: ["12-25", "2026-12-26"],
};

test("the answers have the closing time of that day", () => {
  const say = (time) => fillTime("Until {time}.", short, at(time));
  assert.equal(say("18T09:00"), "Until 4.");
  assert.equal(say("19T09:00"), "Until 1.");
  const { answers } = business;
  for (const text of [answers.open, wrenlow.answers.open, answers.openShort]) {
    assert.ok(text.includes("{time}"), text);
  }
  const html = (time) =>
    strip(
      pages.contact({
        business: { ...short, now: `2026-12-${time}:00-08:00` },
        onSend: async () => ({}),
      }),
    );
  assert.ok(html("19T09:30").includes("in the yard until 1. Ring her."));
  assert.ok(html("25T09:30").includes(answers.closed));
});

test("it is shut on the days in closedOn, and rings back after them", () => {
  assert.equal(isOpen(short, at("24T10:00")), true);
  assert.equal(isOpen(short, at("25T10:00")), false);
  assert.equal(isOpen(short, at("26T10:00")), false);
  // Thursday evening. Friday and Saturday are off, and so is every Sunday.
  assert.equal(getRingBack(short, at("24T15:30")), "on Monday before 10");
  // The day of the business counts, not that of the server.
  assert.equal(isOpen(short, new Date("2026-12-26T00:30Z")), false);
  const away = { ...short, closedOn: ["12-21", "12-22", "12-23", "12-24"] };
  assert.equal(getRingBack(away, at("20T10:00")), "on Friday before 10");
  const never = { ...short, hours: [] };
  assert.equal(getRingBack(never, at("21T10:00")), "soon");
});

/** Until midnight, past it on Friday and Saturday, and all day on Sunday. */
const late = {
  ...business,
  closedOn: [],
  hours: [
    { days: ["Monday", "Tuesday"], opens: "16:00", closes: "00:00" },
    { days: ["Friday", "Saturday"], opens: "17:00", closes: "02:00" },
    { days: ["Sunday"], opens: "00:00", closes: "00:00" },
  ],
};

test("hours can end at midnight or after it", () => {
  const open = (time, site = late) => isOpen(site, at(time));
  const until = (time) => fillTime("{time}", late, at(time));
  assert.equal(open("21T15:59"), false);
  assert.equal(open("21T23:59"), true);
  assert.equal(until("21T23:59"), "midnight");
  assert.equal(open("23T00:00"), false);
  // Friday night goes on until two on Saturday.
  assert.equal(open("18T23:00"), true);
  assert.equal(until("18T23:00"), "2");
  assert.equal(open("19T01:59"), true);
  assert.equal(until("19T01:59"), "2");
  assert.equal(open("19T02:00"), false);
  // Sunday has the whole day, and Monday starts at four.
  assert.equal(open("20T03:00"), true);
  assert.equal(open("20T23:59"), true);
  assert.equal(open("21T00:00"), false);
  // Shut on the day it would start, so also in the night after it.
  const away = { ...late, closedOn: ["2026-12-18"] };
  assert.equal(open("19T01:00", away), false);
  // Shut from Saturday on: Friday's night still ends at two.
  const from = { ...late, closedOn: ["2026-12-19"] };
  assert.equal(open("19T01:00", from), true);
  assert.equal(
    fillTime("{time}", { ...late, locale: "en-GB" }, at("21T20:00")),
    "00:00",
  );
});

test("a late business rings back before midnight, or before it closes", () => {
  const ring = (time) => getRingBack(late, at(time));
  assert.equal(ring("21T17:00"), "before midnight");
  assert.equal(ring("21T23:30"), "tomorrow before 6");
  assert.equal(ring("18T18:00"), "before midnight");
  assert.equal(ring("18T23:30"), "before 2");
  assert.equal(ring("19T00:30"), "before 2");
  assert.equal(ring("19T01:30"), "before midnight");
});

test("the three lines about who picks up are about as long", () => {
  for (const { answers } of [business, wrenlow]) {
    const { always, open, closed } = answers;
    const lengths = [always, open, closed].map(({ length }) => length);
    assert.ok(Math.max(...lengths) - Math.min(...lengths) <= 20, `${lengths}`);
  }
});

test("the form posts, and has its number to ring when it fails", () => {
  const html = strip(
    pages.contact({
      business,
      action: "/contact/send",
      onSend: async () => ({ sent: false }),
    }),
  );
  const [form] = html.match(/<form[^>]*>/);
  assert.match(form, /method="post"/);
  assert.match(form, /action="\/contact\/send"/);
  assert.ok(html.includes(business.copy.contact.privacy));
});

test("inside Magpie every link stays in the preview", () => {
  const base = "/site/local-business";
  const html = pages.home({ business: { ...business, base } });
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)];
  assert.ok(links.length > 5);
  for (const [, href] of links) {
    assert.match(href, /^(\/site\/local-business(\/|$)|tel:|mailto:|#)/);
  }
});

const { default: meta } = await import("../templates/local-business/meta.ts");
const { searchTemplates } = await import("./search-templates.ts");
const { folders } = await import("./library.mjs");

test("no template has the name of a component", () => {
  const names = readdirSync(new URL("../templates/", import.meta.url));
  for (const { name } of folders) assert.ok(!names.includes(name), name);
});

test("a search finds the template by the trade, and first when it asks for a site", () => {
  const find = (query) => searchTemplates([meta], query);
  assert.deepEqual(find("roofer"), {
    templates: [meta],
    templatesFirst: false,
  });
  for (const query of ["plumber website", "template", "site for a cleaner"]) {
    assert.deepEqual(find(query), { templates: [meta], templatesFirst: true });
  }
  assert.deepEqual(find("button").templates, []);
});

const {
  getBusinessData,
  getLeftovers,
  getLlmsText,
  getServiceData,
  getSitemap,
  toJsonLd,
} = await import(`${shared}/lib/launch.ts`);
const { getReport } = await import(`${shared}/lib/find-leftovers.ts`);
const { getPages } = await import(`${install}/lib/pages.ts`);
const { keepSettings } = await import("./preview.ts");

const withPage = business.services.filter(({ page }) => page);

/** The HTML of every page, as a production build makes it. */
function renderAll(business, demoReviews) {
  process.env.NODE_ENV = "production";
  const { services, service, ...others } = pages;
  return [
    services({ business }),
    ...business.services
      .filter(({ page }) => page)
      .map((one) => service({ business, service: one, demoReviews })),
    ...Object.values(others).map((render) => render({ business, demoReviews })),
  ].map(strip);
}

/** A copy with every text changed, for a business that isn't the example. */
function mapTexts(value, change) {
  if (typeof value === "string") return change(value);
  if (Array.isArray(value)) return value.map((one) => mapTexts(one, change));
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [key, mapTexts(one, change)]),
  );
}

const ready = {
  ...mapTexts(business, (text) =>
    text
      .replaceAll("Thackle", "Corran")
      .replaceAll("thackle.example", "corranroofs.com")
      .replaceAll("josie@", "ada@")
      .replaceAll("Josie", "Ada")
      .replaceAll("Marrow Creek", "Bend")
      .replaceAll("14 Mill Road", "3 Elm Road")
      .replaceAll(/\(541\) 555-01(\d\d)/g, "(541) 382-01$1")
      .replaceAll(/541555(01\d\d)/g, "541382$1")
      .replaceAll(/https:\/\/images\.unsplash\.com[^"]*/g, "/photos/roof.jpg"),
  ),
  license: "CCB 218804",
  privacyHref: "/privacy",
  reviews: [real],
};
ready.address.postalCode = "97701";
// The owner said yes to them.
for (const { page } of ready.services) {
  for (const question of page?.questions ?? []) delete question.promise;
}
const words = ["Thackle Roofing", "Josie Thackle", "14 Mill Road"];
const names = ["Thackle", "Josie", "Marrow Creek"];

const { exampleNames, exampleWords, getChecks } = await import(
  `${install}/lib/leftovers.ts`
);

/** Nothing to look at on a map, and nothing of the example. */
const mapless = {
  ...ready,
  license: false,
  ringBack: "agreed",
  area: { places: [{ name: "Bend" }, { name: "Sisters" }] },
  look: { ...ready.look, footerLine: null },
};

test("without positions the towns are a list, and nothing is guessed", () => {
  const html = strip(
    pages.contact({ business: mapless, onSend: async () => ({}) }),
  );
  assert.doesNotMatch(html, /A map of|on the map/);
  assert.match(html, /<button[^>]*aria-pressed="false"[^>]*>Sisters</);
  const [half] = business.area.places;
  const mixed = { ...business.area, places: [half, { name: "Tilden" }] };
  assert.doesNotMatch(
    strip(
      pages.contact({
        business: { ...business, area: mixed },
        onSend: async () => ({}),
      }),
    ),
    />The yard</,
  );
});

test("the second button leads where the trade needs it", () => {
  const link = (to) => {
    const copy = { ...business.copy, second: { label: "Ask", to } };
    const [, href] = pages
      .home({ business: { ...business, copy } })
      .match(/href="([^"]*)"[^>]*>(?:<[^>]*>)*Ask</);
    return href;
  };
  assert.equal(link("photo"), "/contact#photo");
  assert.equal(link("form"), "/contact#request");
  assert.equal(link("/services"), "/services");
});

test("a service page shows three others at most", () => {
  const many = Array.from({ length: 7 }, (_, index) => ({
    ...business.services[0],
    slug: `job-${index}`,
    name: `Job ${index}`,
    seen: `Job ${index}`,
  }));
  const html = strip(
    pages.service({
      business: { ...business, services: many },
      service: many[5],
    }),
  );
  const shown = [...html.matchAll(/href="\/services\/(job-\d)"/g)];
  assert.deepEqual(
    shown.map(([, slug]) => slug),
    ["job-0", "job-1", "job-6"],
  );
});

test("the checks find the example's map, line, trade and promise", () => {
  assert.deepEqual(getChecks(mapless), []);
  const text = getChecks({ ...business, schemaType: "Locksmith" })
    .map(({ text }) => text)
    .join("\n");
  for (const part of [
    "Tilden",
    "look.footerLine",
    'rings "before 5" that day',
    "RoofingContractor",
    "No license number",
  ]) {
    assert.ok(text.includes(part), `${part} in\n${text}`);
  }
  assert.ok(!getChecks(business).some(({ text }) => /RoofingC/.test(text)));
});

const { findInFiles } = await import(`${shared}/lib/find-in-files.ts`);

test("a name of the example is found in the site's other files", () => {
  mock.method(process, "cwd", () =>
    fileURLToPath(new URL(install, import.meta.url)),
  );
  const own = ["lib/business.ts", "lib/leftovers.ts"];
  assert.deepEqual(findInFiles(["Thackle", "Josie"], own), []);
  assert.deepEqual(findInFiles(["Thackle"], own.slice(1)), [
    "lib/business.ts (Thackle)",
  ]);
});

test("a photo that was picked on purpose isn't a leftover", () => {
  process.env.REQUEST_URL = "https://forms.test/abc";
  const src = "https://images.unsplash.com/photo-1";
  const find = (hero) =>
    getLeftovers(
      { ...ready, photos: { ...ready.photos, hero } },
      { words },
    ).map(({ text }) => text);
  assert.match(find({ src, alt: "" }).join(), /photos\.hero\.src/);
  assert.deepEqual(find({ src, alt: "", chosen: true }), []);
});

const demos = [
  [business, meta.demos[0]],
  [wrenlow, meta.demos[1]],
];

test("the pages in meta.ts are the pages of each business", () => {
  for (const [business, { pages }] of demos) {
    assert.deepEqual(
      pages.map(({ path }) => path).filter((path) => path !== "/404"),
      getPages(business).map(({ path }) => path),
    );
  }
});

test("titles and descriptions fit in search results", () => {
  for (const [business] of demos) {
    const { services, about, contact } = business.copy;
    const titles = [
      `${business.name} | ${business.what}`,
      ...[services, about, contact].map(
        ({ metaTitle }) => `${metaTitle} | ${business.name}`,
      ),
      ...business.services.flatMap(({ page, price }) =>
        page
          ? `${page.title}, ${formatPrice(business, price)} | ${business.name}`
          : [],
      ),
    ];
    for (const title of titles) assert.ok(title.length <= 64, title);
    for (const { description } of getPages(business)) {
      assert.ok(
        description.length >= 70 && description.length <= 160,
        `${description.length}: ${description}`,
      );
    }
  }
});

test("Wrenlow has no word or photo of Thackle on any page", () => {
  const photos = new Set(
    [...JSON.stringify(business).matchAll(/photo-[\da-f]+-[\da-f]+/g)].flat(),
  );
  assert.ok(photos.size > 5);
  for (const html of renderAll(wrenlow, wrenlow.reviews)) {
    const found = html.match(
      /thackle|josie|marrow|tilden|sawyer|pine fork|halfway|shingle|flashing|gutter|.{30}0142/i,
    );
    assert.equal(found?.[0], undefined);
    for (const photo of photos) assert.ok(!html.includes(photo), photo);
    assert.equal(html.match(/<h1/g)?.length, 1);
  }
});

test("no copy has an em dash or a straight quote", () => {
  for (const [business] of demos) {
    mapTexts(business, (text) => {
      if (!/^(https?|tel):/.test(text)) assert.doesNotMatch(text, /—|['"]/);
      return text;
    });
  }
});

test("another business has no word of the example on any page", () => {
  for (const html of renderAll(ready)) {
    assert.doesNotMatch(html, /thackle|josie|marrow|555-01|unsplash/i);
    assert.equal(html.match(/<h1/g)?.length, 1);
  }
});

test("the build lists what is still from the example, with its place", () => {
  process.env.REQUEST_URL = "https://forms.test/abc";
  assert.deepEqual(getLeftovers(ready, { words }), []);
  assert.match(getReport([]), /Nothing made up/);

  const found = getLeftovers(business, { words, names });
  const report = getReport(found);
  for (const text of [
    "phone number: phone.label",
    ".example: url",
    "address.postalCode",
    "chosen: true`: services.0.page.photo.src",
    business.reviews[0].name,
    '"Thackle"',
    '"Josie"',
    '"Marrow Creek"',
    'say yes to: "How soon can somebody be here tonight?"',
  ]) {
    assert.ok(report.includes(text), `${text} in\n${report}`);
  }
  assert.ok(found.filter(({ hides }) => hides).length >= 8);

  // Missing isn't made up, so it doesn't hide the site.
  delete process.env.REQUEST_URL;
  const missing = getLeftovers({ ...ready, privacyHref: undefined }, { words });
  assert.equal(missing.length, 2);
  assert.ok(missing.every(({ hides }) => !hides));
});

test("a client may have a name or a street of the example", () => {
  process.env.REQUEST_URL = "https://forms.test/abc";
  const list = (site) =>
    getLeftovers(
      { ...mapless, ...site },
      { words: exampleWords, names: exampleNames },
    );
  const client = list({
    owner: "Nora",
    people: [{ name: "Nora Quill", role: "Calls" }],
    address: { ...ready.address, street: "3 Mill Road" },
  });
  assert.ok(client.every(({ hides }) => !hides));
  assert.match(getReport(client), /"Nora"[^]*"Mill Road"/);
  assert.doesNotMatch(getReport(client), /stay away/);
  for (const site of [
    { address: { ...ready.address, street: "14 Mill Road" } },
    { people: [{ name: "Nora Wrenlow", role: "Calls" }] },
  ]) {
    assert.ok(list(site).some(({ hides }) => hides));
  }
  // Every full name of both examples is one of them.
  for (const { people, reviews, address, name } of [business, wrenlow]) {
    for (const full of [
      name,
      address.street,
      ...[...people, ...reviews].map((one) => one.name),
    ]) {
      if (full.includes(" ")) assert.ok(exampleWords.includes(full), full);
    }
  }
});

test("made-up numbers are found however they are written", () => {
  process.env.REQUEST_URL = "https://forms.test/abc";
  const find = (label) =>
    getLeftovers({ ...ready, phone: { label, href: "/" } }, { words }).length;
  for (const label of [
    "(541) 555-0142",
    "+1 541 555 0142",
    "541.555.0142",
    "01632 960 123",
    "+44 1632 960123",
    "07700 900456",
    "020 7946 0018",
    "+44 (0)20 7946 0018".replace("(0)", ""),
    "0808 157 0999",
  ]) {
    assert.equal(find(label), 1, label);
  }
  for (const label of ["(541) 382-0142", "01865 960123", "07701 900456"]) {
    assert.equal(find(label), 0, label);
  }
});

test("search data has the facts and no review, and can't end its script", () => {
  const data = getBusinessData(business, { image: "/a.jpg", towns: ["Bend"] });
  assert.equal(data["@type"], business.schemaType);
  assert.equal(data.image, `${business.url}/a.jpg`);
  assert.match(data.telephone, /^\+?\d+$/);
  assert.equal(data.openingHoursSpecification.length, business.hours.length);
  assert.deepEqual(data.areaServed, [{ "@type": "City", name: "Bend" }]);
  const service = getServiceData(business, {
    name: "Tarp",
    description: "</script>",
    path: "/services/tarp",
    towns: ["Bend"],
  });
  assert.equal(service.provider["@id"], data["@id"]);
  const all = toJsonLd([data, service]);
  assert.doesNotMatch(all, /<|review|rating|FAQPage|offer|price"/i);
});

test("search data has the days off, and hours past midnight", () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-26T12:00Z") });
  const get = (site) =>
    getBusinessData({ ...business, ...site }, { image: "/a.jpg" });
  const off = get({ closedOn: ["12-25", "2026-12-24", "02-29"] });
  assert.deepEqual(
    off.specialOpeningHoursSpecification.map(({ validFrom, opens, closes }) =>
      [validFrom, opens, closes].join(" "),
    ),
    [
      "2026-12-25 00:00 00:00",
      "2027-12-25 00:00 00:00",
      "2026-12-24 00:00 00:00",
    ],
  );
  // The same twice means shut, so a whole day ends a minute early.
  assert.deepEqual(
    get(late).openingHoursSpecification.map(({ opens, closes }) => [
      opens,
      closes,
    ]),
    [
      ["16:00", "00:00"],
      ["17:00", "02:00"],
      ["00:00", "23:59"],
    ],
  );
});

test("the sitemap and llms.txt have every page", () => {
  const list = getPages(business);
  const sitemap = getSitemap(
    business,
    list.map(({ path }) => path),
  );
  assert.equal(sitemap.length, 4 + withPage.length);
  const text = getLlmsText(business, { intro: "x", pages: list, facts: [] });
  for (const { url } of sitemap) {
    assert.ok(url.startsWith("https://"));
    assert.ok(text.includes(`(${url})`), url);
  }
  assert.ok(text.includes(business.phone.label));
});

test("a stopped clock is in the first HTML", () => {
  // The other lines are in there too, hidden, so that nothing moves.
  const at = (now) =>
    strip(pages.home({ business: { ...business, now } })).replaceAll(
      /<span aria-hidden="true"[^>]*>[^<]*/g,
      "",
    );
  assert.ok(at("2026-12-21T14:30-08:00").includes("Open until 5"));
  assert.ok(!at("2026-12-21T22:30-08:00").includes("Open until 5"));
  assert.ok(!at(undefined).includes("Open until 5"));
});

test("a link keeps the preview's settings, and its own win", () => {
  const search = "?mode=dark&now=x&town=Bend";
  assert.equal(
    keepSettings("/site/a/contact", search),
    "/site/a/contact?mode=dark&now=x",
  );
  assert.equal(
    keepSettings("/site/a?mode=light&room=2#top", search),
    "/site/a?mode=light&room=2&now=x#top",
  );
  assert.equal(keepSettings("/site/a#top", ""), "/site/a#top");
});
