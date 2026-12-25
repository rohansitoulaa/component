/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openChrome } from "../../../scripts/chrome.mjs";
import { bundle } from "../bundle.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { ContactBooking } from "@/library/contact-booking/contact-booking";
  import { HeroProduct } from "@/library/hero-product/hero-product";
  const rooms = [
    { id: "a", name: "Room A", price: 90 },
    { id: "b", name: "Room B", price: 80 },
  ];
  function Booking() {
    const [free, setFree] = useState(rooms);
    window.takeRoom = () => setFree(rooms.slice(1));
    return <ContactBooking title="Stay" today="2027-03-01" rooms={free}
      defaultRoom="a" onRequest={async () => {}} />;
  }
  function Product() {
    const [notes, setNotes] = useState([]);
    window.setNotes = setNotes;
    return <HeroProduct title="Freezer" note={{ author: "Odile", time: "23:40", body: "Hm" }}
      seenBy={{ name: "Marcus", time: "05:55" }} notes={notes} />;
  }
  let root;
  window.show = (name) => {
    root?.unmount();
    root = createRoot(document.body.appendChild(document.createElement("div")));
    root.render(name === "booking" ? <Booking /> : <Product />);
  };
`);

let chrome, run;
before(async () => {
  chrome = await openChrome();
  const { targetId } = await chrome.send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await chrome.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  run = async (expression) => {
    const { result, exceptionDetails } = await chrome.send(
      "Runtime.evaluate",
      { expression, awaitPromise: true, returnByValue: true },
      sessionId,
    );
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description);
    }
    return result.value;
  };
  await run(
    `window.process = { env: { NODE_ENV: "development" } };
     window.rest = () => new Promise((done) => setTimeout(done, 200));
     window.type = (name, value) => {
       const field = document.querySelector("[name=" + name + "]");
       Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(field, value);
       field.dispatchEvent(new Event("input", { bubbles: true }));
     };
     window.press = (day) => document.querySelector('[data-day="' + day + '"]').click();
     ${code}; 0`,
  );
});
after(() => chrome?.close());

const click = `(find) => document.querySelector(find).click()`;

test("asking without a day to leave says so, on that day", async () => {
  await run(`show("booking"); rest()`);
  await run(`press("2027-03-10"); rest()`);
  await run(`type("name", "Nell"); type("email", "n@post.example"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  assert.match(
    await run(`document.querySelector("form").innerText`),
    /Pick the day you leave\./,
  );
  assert.equal(await run(`document.activeElement.dataset.day`), "2027-03-10");
});

test("the confirmation stays when the booked room leaves the list", async () => {
  await run(`press("2027-03-12"); rest()`);
  await run(`(${click})("[type=radio]"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  await run(`takeRoom(); rest()`);
  const page = await run(`document.body.innerText`);
  assert.match(page, /Room A is yours/);
  assert.match(page, /£180/);
  assert.match(page, /Ask for another room/);
});

test('"Seen" stays with its note when another comes in before it', async () => {
  await run(`show("product"); rest()`);
  const note = (id, seen) =>
    `{ id: "${id}", title: "${id}", author: "A", time: "1", body: "B", seen: ${seen} }`;
  const seen = () =>
    run(
      `[...document.querySelectorAll("li")].filter((li) => li.textContent.includes("Seen")).map((li) => li.textContent.match(/van|rye/)[0])`,
    );
  await run(`setNotes([${note("van", true)}]); rest()`);
  assert.deepEqual(await seen(), ["van"]);
  await run(`setNotes([${note("rye", false)}, ${note("van", true)}]); rest()`);
  assert.deepEqual(await seen(), ["van"]);
});
