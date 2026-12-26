import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";

/* A total is what people pay. None of these may work one out from a price a
   night, because cleaning and tax would be missing. */

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { ContactBooking } from "@/library/contact-booking/contact-booking";
  import { ProfileListing } from "@/library/profile-listing/profile-listing";
  import { StayCard } from "@/library/stay-card/stay-card";
  globalThis.totals = {
    card: (props) => renderToString(<StayCard name="Last Stop" currency="EUR" {...props} />),
    listing: (props) => renderToString(<ProfileListing name="Burgi" listingsTitle="Her houses"
      listings={[]} currency="EUR" {...props} />),
    booking: (props) => renderToString(<ContactBooking title="Stay" today="2027-03-01" currency="EUR"
      rooms={[{ id: "a", name: "Room A", price: 90 }, { id: "b", name: "Room B", price: 70, from: true }]}
      defaultRoom="a" defaultStay={{ arrive: "2027-03-10", leave: "2027-03-12" }} {...props} />),
  };
`);
new Function("require", code)(createRequire(import.meta.url));
const { totals } = globalThis;
const toText = (html) =>
  html
    .replaceAll("<!-- -->", "")
    .replaceAll(/<[^>]*>/g, " ")
    .replaceAll(/\s+/g, " ");

test("stay card: with a total it says that, and no other price", () => {
  const text = toText(totals.card({ price: 109, nights: 3, total: 411 }));
  assert.match(text, /€411 for 3 nights/);
  assert.deepEqual(text.match(/€\d+/g), ["€411"]);
});

test("stay card: it never works out a total by itself", () => {
  const text = toText(totals.card({ price: 109, nights: 3 }));
  assert.match(text, /€109 a night/);
  assert.deepEqual(text.match(/€\d+/g), ["€109"]);
});

test("host profile: a listing can have a total", () => {
  const listings = [{ name: "The Smithy", total: 367, nights: 3 }];
  const text = toText(totals.listing({ listings }));
  assert.match(text, /€367 for 3 nights/);
  assert.deepEqual(text.match(/€\d+/g), ["€367"]);
});

test("host profile: the rating and its words can both be left out", () => {
  const none = totals.listing({ noRating: null });
  assert.doesNotMatch(none, /No reviews|<dl|m10 2\.2/);
  const facts = [{ value: "3", label: "Houses" }];
  const some = totals.listing({ noRating: null, facts });
  assert.match(some, /<dl/);
  assert.doesNotMatch(some, /m10 2\.2/);
  // Not said, it stays as it was.
  assert.match(totals.listing({}), /No reviews yet/);
});

test("booking: the total is the one it is told, everywhere", () => {
  const asked = [];
  const text = toText(
    totals.booking({
      getTotal: (stay) => {
        asked.push(stay);
        return stay.room === "a" ? 251.5 : 211;
      },
    }),
  );
  assert.deepEqual(asked[0], {
    arrive: "2027-03-10",
    leave: "2027-03-12",
    nights: 2,
    guests: 2,
    room: "a",
  });
  // The sum by the button, and each room for the same nights.
  assert.equal(text.match(/€251\.50/g).length, 2);
  assert.match(text, /€211, 2 nights/);
  assert.doesNotMatch(text, /€180|€140|€90|€70|a night|from €/);
});

test("booking: without it, it is the price of the nights as before", () => {
  const text = toText(totals.booking({}));
  assert.match(text, /€180/);
  assert.match(text, /€90 a night/);
  assert.match(text, /from €70 a night/);
});
