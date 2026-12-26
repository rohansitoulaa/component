/* Opens Chrome, so it isn't part of `npm test`:
   node --test src/registry/browser/*.test.mjs */
import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openChrome } from "../../../scripts/chrome.mjs";
import { bundle } from "../bundle.mjs";

const code = bundle(`
  import { useState } from "react";
  import { createRoot, hydrateRoot } from "react-dom/client";
  import { renderToString } from "react-dom/server.browser";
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
  const Late = () => <ContactBooking title="Stay" today="2027-03-01" action="/ask"
    minNights={2} unavailable={["2027-03-20"]} rooms={rooms} onRequest={async () => {}} />;
  window.late = (arrive, leave) => {
    root?.unmount();
    document.body.innerHTML = "<div>" + renderToString(<Late />) + "</div>";
    document.querySelector("[name=arrive]").value = arrive;
    document.querySelector("[name=leave]").value = leave;
    root = hydrateRoot(document.body.firstChild, <Late />);
  };
  window.ask = (props, answer) => {
    window.asked = [];
    root?.unmount();
    root = createRoot(document.body.appendChild(document.createElement("div")));
    root.render(<ContactBooking title="Stay" today="2027-03-01" defaultRoom="a" rooms={rooms}
      onRequest={async (request) => { asked.push(request); return answer; }} {...props} />);
  };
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

test("nights typed before the scripts came are kept, or it says why not", async () => {
  const get = async (arrive, leave) => {
    await run(`late("${arrive}", "${leave}"); rest()`);
    return run(`({
      line: document.querySelector("[role=status]").textContent,
      picked: [...document.querySelectorAll("[data-day].bg-primary")].map((day) => day.dataset.day),
    })`);
  };
  const cases = [
    [
      "2027-03-10",
      "2027-03-12",
      /10 Mar to .*12 Mar/,
      ["2027-03-10", "2027-03-12"],
    ],
    ["2027-03-10", "", /From .*10 Mar/, ["2027-03-10"]],
    ["2027-03-10", "2027-03-11", /2 nights at least/, ["2027-03-10"]],
    ["2027-03-19", "2027-03-22", /a night in between/, ["2027-03-19"]],
    ["2027-03-10", "2027-03-09", /Pick the day you leave/, ["2027-03-10"]],
    ["2027-02-10", "2027-02-12", /That day is over/, []],
    ["2027-03-20", "2027-03-22", /Nothing is free/, []],
    ["12027-03-20", "12027-03-22", /Pick the day you arrive/, []],
  ];
  for (const [arrive, leave, line, picked] of cases) {
    const found = await get(arrive, leave);
    assert.match(found.line, line, `${arrive} ${leave}`);
    assert.deepEqual(found.picked, picked, `${arrive} ${leave}`);
  }
});

test("too few nights from an address aren't sent, and it says how many", async () => {
  await run(
    `ask({ minNights: 2, defaultStay: { arrive: "2027-03-10", leave: "2027-03-11" } }); rest()`,
  );
  const line = `document.querySelector("[role=status]").textContent`;
  assert.match(await run(line), /2 nights at least/);
  await run(`type("name", "Nell"); type("email", "n@post.example"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  assert.equal(await run(`asked.length`), 0);
  assert.match(await run(line), /2 nights at least/);
  assert.equal(await run(`document.activeElement.dataset.day`), "2027-03-10");

  // Another day to leave is all it takes.
  await run(`press("2027-03-12"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  assert.equal(await run(`asked[0].nights`), 2);
});

test("a day that ended while the page was open is said to be over", async () => {
  await run(
    `ask({ defaultStay: { arrive: "2027-03-01", leave: "2027-03-03" } }, { today: "2027-03-02" }); rest()`,
  );
  await run(`type("name", "Nell"); type("email", "n@post.example"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  assert.match(
    await run(`document.querySelector("[role=status]").textContent`),
    /That day is over\. Pick the day you arrive\./,
  );
  assert.equal(await run(`document.activeElement.dataset.day`), "2027-03-02");
  assert.equal(
    await run(`document.querySelector('[data-day="2027-03-01"]').ariaDisabled`),
    "true",
  );
  assert.equal(
    await run(`document.querySelector("[name=name]").value`),
    "Nell",
  );

  // New nights go out.
  await run(`press("2027-03-02"); rest()`);
  await run(`press("2027-03-04"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  assert.equal(await run(`asked[1].arrive`), "2027-03-02");
});

test("one total for these people and nights, up to the confirmation", async () => {
  // 90 or 80 a night, 40 for cleaning, and 2 for each of them a night.
  const getTotal = `({ nights, guests, room }) =>
    nights * (room === "a" ? 90 : 80) + 40 + 2 * guests * nights`;
  await run(
    `ask({ getTotal: ${getTotal}, defaultStay: { arrive: "2027-03-10", leave: "2027-03-12" } }); rest()`,
  );
  const text = () => run(`document.querySelector("form").innerText`);
  assert.match(await text(), /£228[^]*£208/);

  // A third person, and then the other room.
  await run(
    `document.querySelector('form [aria-label=Increase]').click(); rest()`,
  );
  assert.match(await text(), /£232[^]*£212/);
  await run(`document.querySelectorAll("[type=radio]")[1].click(); rest()`);
  await run(`type("name", "Nell"); type("email", "n@post.example"); rest()`);
  await run(`(${click})("[type=submit]"); rest()`);
  const { total, guests } = await run(`asked[0]`);
  assert.deepEqual({ total, guests }, { total: 212, guests: 3 });
  const page = await run(`document.body.innerText`);
  assert.match(page, /£212/);
  assert.doesNotMatch(page, /£160|£180/);
});
