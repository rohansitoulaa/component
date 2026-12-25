import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test, { afterEach, mock } from "node:test";
import { bundle } from "./bundle.mjs";
import "./library.mjs";

const install = "../templates/local-business/install";
const { business } = await import(`${install}/lib/business.ts`);
const { getReviews, getRingBack, isOpen } = await import(
  `${install}/lib/site.ts`
);
const { sendRequest } = await import(`${install}/lib/send-request.ts`);

const { NODE_ENV } = process.env;
afterEach(() => {
  mock.restoreAll();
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
  import { ContactPage } from "@/templates/local-business/install/components/site/contact-page";
  globalThis.pages = {
    home: (props) => renderToString(<HomePage {...props} />),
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
const strip = (html) => html.replace(/<!-- -->/g, "");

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

test("the three lines about who picks up are about as long", () => {
  const { always, open, closed } = business.answers;
  const lengths = [always, open, closed].map(({ length }) => length);
  assert.ok(Math.max(...lengths) - Math.min(...lengths) <= 20, `${lengths}`);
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
