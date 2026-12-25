import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { ContactBooking } from "@/library/contact-booking/contact-booking";
  import { ContactMap } from "@/library/contact-map/contact-map";
  import { FooterNewsletter } from "@/library/footer-newsletter/footer-newsletter";
  import { HeaderFloating } from "@/library/header-floating/header-floating";
  import { HeaderFullscreen } from "@/library/header-fullscreen/header-fullscreen";
  import { HeaderSimple } from "@/library/header-simple/header-simple";
  import { HeroBookingBar } from "@/library/hero-photo/hero-photo";
  const links = [{ label: "Rooms", href: "/rooms" }];
  globalThis.html = {
    map: (props) => renderToString(<ContactMap title="Roof" map={null}
      places={[{ name: "Tilden", x: 1, y: 1, line: "Tuesdays." }]}
      yard={{ label: "Yard", x: 2, y: 2 }}
      details={{ address: "Mill Road", hours: "7 to 5", phone: { label: "555-0142", href: "tel:1" } }}
      {...props} />),
    booking: (props) => renderToString(<ContactBooking title="Stay" today="2027-03-01"
      rooms={[{ id: "a", name: "Room A", price: 90 }]} noScript="Ring us." {...props} />),
    newsletter: (props) => renderToString(<FooterNewsletter title="Tides" noScript="Write to us." {...props} />),
    bar: (props) => renderToString(<HeroBookingBar {...props} />),
    simple: () => renderToString(<HeaderSimple logo="A" links={links} phone={{ label: "555-0142", href: "tel:1" }} />),
    floating: () => renderToString(<HeaderFloating logo="A" sections={[{ id: "rooms", label: "Rooms" }]} />),
    fullscreen: () => renderToString(<HeaderFullscreen logo="A" links={links} />),
  };
`);
new Function("require", code)(createRequire(import.meta.url));
const { html } = globalThis;

const form = (page) => page.match(/<form[^>]*>/)[0];
const submit = (page) => page.match(/<button[^>]*type="submit"[^>]*>/)[0];

const fields = {
  map: ["town", "name", "phone", "photo"],
  booking: ["arrive", "leave", "guests", "room", "name", "email"],
  newsletter: ["email"],
};
for (const [name, names] of Object.entries(fields)) {
  test(`${name}: nothing typed can end up in the address`, () => {
    assert.match(form(html[name]({})), /method="post"/);
  });

  test(`${name}: without an action the button waits and a line says why`, () => {
    const page = html[name]({});
    assert.match(submit(page), / disabled=""/);
    assert.match(page, /<noscript>/);
  });

  test(`${name}: with an action it posts there without scripts`, () => {
    const page = html[name]({ action: "/api/ask" });
    assert.match(form(page), /action="\/api\/ask"/);
    assert.doesNotMatch(submit(page), / disabled=""/);
    for (const field of names)
      assert.ok(page.includes(`name="${field}"`), field);
  });
}

const typed = {
  map: ["town", "name", "phone"],
  booking: ["arrive", "leave", "name", "email"],
  newsletter: ["email"],
  bar: ["arrive", "leave"],
};
for (const [name, names] of Object.entries(typed)) {
  test(`${name}: an empty form can't be sent before the scripts`, () => {
    const page = html[name]({ action: "/api/ask" });
    for (const field of names) {
      const [tag] = page.match(
        new RegExp(`<(input|select)[^>]*name="${field}"[^>]*>`),
      );
      assert.match(tag, / required=""/, field);
    }
  });
}

test("booking: a room, guests and a note can be there from the start", () => {
  const rooms = [
    { id: "a", name: "Room A", price: 90 },
    { id: "b", name: "Room B", price: 145, from: true, sleeps: 3 },
  ];
  const page = html
    .booking({
      rooms,
      defaultStay: { arrive: "2027-03-10", leave: "2027-03-12" },
      defaultRoom: "b",
      defaultGuests: 3,
      note: "You pay nothing now.",
    })
    .replaceAll("<!-- -->", "");
  assert.match(page.match(/<input[^>]*value="b"[^>]*>/)[0], / checked=""/);
  assert.match(page, /name="guests"[^>]*value="3"|value="3"[^>]*name="guests"/);
  assert.match(page, />from £290</);
  assert.match(page, />from £145 a night</);
  assert.match(page, />£90 a night</);
  const [, id] = page.match(/<p id="([^"]+)"[^>]*>You pay nothing now\./);
  assert.ok(submit(page).includes(`aria-describedby="${id}"`));
});

test("booking: without scripts every room can be picked, whatever the first nights were", () => {
  const props = {
    defaultStay: { arrive: "2027-03-10", leave: "2027-03-12" },
    unavailable: ["2027-03-10"],
    defaultRoom: "a",
  };
  const radio = (more) =>
    html
      .booking({ ...props, ...more })
      .match(/<input[^>]*name="room"[^>]*>/)[0];
  assert.doesNotMatch(radio({ action: "/api/ask" }), / disabled=""/);
  assert.match(radio({ action: "/api/ask" }), / checked=""/);
  // Without an address to post to, only the scripts can send it.
  assert.match(radio({}), / disabled=""/);
});

test("map: a note stands by the button and describes it", () => {
  const page = html.map({ note: "Josie reads it herself." });
  const [, id] = page.match(/<p id="([^"]+)"[^>]*>Josie reads it herself\./);
  assert.ok(submit(page).includes(`aria-describedby="${id}"`));
  assert.doesNotMatch(submit(html.map({})), /aria-describedby/);
});

test("booking: a room that isn't there is not picked", () => {
  const page = html.booking({ defaultRoom: "z", defaultGuests: 9 });
  assert.doesNotMatch(page, / checked=""/);
  assert.match(page, /name="guests"[^>]*value="4"|value="4"[^>]*name="guests"/);
});

test("the search bar keeps GET, and waits when it has nowhere to go", () => {
  assert.doesNotMatch(form(html.bar({ action: "/rooms" })), /method="post"/);
  assert.doesNotMatch(submit(html.bar({ action: "/rooms" })), / disabled=""/);
  assert.match(submit(html.bar({})), / disabled=""/);
});

for (const [name, href] of [
  ["simple", "/rooms"],
  ["floating", "#rooms"],
  ["fullscreen", "/rooms"],
]) {
  test(`header-${name}: the links are in the page from the server`, () => {
    assert.ok(html[name]().includes(`href="${href}"`));
  });
}
