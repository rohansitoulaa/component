import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const page = {};
new Function(
  "require",
  "page",
  bundle(`
    import { createElement } from "react";
    import { renderToString } from "react-dom/server";
    import { conversation, call, bookings, jobs, callsAWeek } from "@/lib/smeech";
    import { MessageThread } from "@/library/message-thread/message-thread";
    const all = { MessageThread };
    page.render = (name, props) => renderToString(createElement(all[name], props));
    Object.assign(page, { conversation, call, bookings, jobs, callsAWeek });
  `),
)(createRequire(import.meta.url), page);

/** What somebody reads, or hears, one piece after the other. */
const read = (html) =>
  html
    .replaceAll("<!-- -->", "")
    .replaceAll("&#x27;", "'")
    .replaceAll(/<[^>]+>/g, "|")
    .replaceAll(/\|[|\s]*/g, "|");
const thread = (entries, props) =>
  page.render("MessageThread", {
    customerName: "Imogen Rudd",
    entries,
    ...props,
  });
const ours = (more) => ({
  id: "a",
  kind: "message",
  from: "business",
  writer: { kind: "person", name: "Hattie" },
  time: "08:15",
  text: "Hello",
  ...more,
});

test("the data of the eight parts agrees with itself", () => {
  const { call, bookings, jobs, callsAWeek } = page;
  let last = 0;
  for (const { start, end } of call.lines) {
    assert.ok(start >= last && end > start);
    last = end;
  }
  assert.ok(last <= call.duration);
  assert.equal(
    new Set(bookings.map(({ id }) => id)).size,
    bookings.length,
    "ids",
  );
  // Nobody is in two places at once.
  for (const a of bookings) {
    for (const b of bookings) {
      if (a === b || a.person !== b.person) continue;
      assert.ok(a.end <= b.start || b.end <= a.start, `${a.id}, ${b.id}`);
    }
  }
  const sums = ["priced", "booked", "swept", "paid"].map((stage) =>
    jobs
      .filter((job) => job.stage === stage)
      .reduce((sum, { amount }) => sum + amount, 0),
  );
  assert.deepEqual(sums, [270, 380, 195, 65]);
  assert.equal(callsAWeek.thisAutumn[8], 47);
  assert.equal(callsAWeek.lastAutumn[8], 38);
});

test("who wrote it is on every message, before its words", () => {
  const text = read(thread(page.conversation));
  const assistant = text.split("Assistant|, |").length - 1;
  assert.equal(assistant, 2);
  assert.match(text, /Assistant\|, \|19:46\|Hello Imogen/);
  assert.match(text, /Imogen Rudd\|, \|20:03\|Thank you/);
  assert.match(text, /Hattie\|, \|08:12\|\. Only your team sees this\.\|That/);
});

test("a machine never passes for a person", () => {
  const get = (more) => thread([ours(more)]);
  const person = /border-transparent bg-primary/;
  assert.match(get(), person);
  const cases = [
    [{ writer: { kind: "assistant" } }, "Assistant"],
    [{ writer: { kind: "assistant", name: "Ruby" } }, "Assistant Ruby"],
    [{ writer: { kind: "automatic" } }, "Automatic"],
    [
      { writer: { kind: "assistant" }, sentBy: "Hattie" },
      "Written by the assistant, sent by Hattie",
    ],
    [
      { writer: { kind: "assistant" }, sentBy: "Hattie", wasChanged: true },
      "Written by the assistant, changed and sent by Hattie",
    ],
    // Data from a server isn't checked by TypeScript.
    [{ writer: undefined }, "Writer not known"],
    [{ writer: { kind: "bot", name: "Hattie" } }, "Writer not known"],
  ];
  for (const [more, who] of cases) {
    const html = get(more);
    assert.ok(read(html).includes(`|${who}|, |08:15|`), who);
    assert.doesNotMatch(html, person, who);
  }
});

test("nothing is said about how it went unless the app knows", () => {
  const act = { onRetry() {}, onCheck() {}, onCancel() {} };
  const get = (state, more) =>
    read(thread([ours({ state, ...more })], act)).replaceAll("|", " ");
  assert.doesNotMatch(get(undefined), /[Ss]ent|Sending|Delivered/);
  assert.doesNotMatch(get("read"), /undefined|[Ss]ent|Sending|Delivered/);
  const words = {
    waiting: "Not sent yet. It goes when you’re back online. Don’t send it",
    sending: "Sending.",
    sent: "Sent.",
    delivered: "Delivered.",
    returned: "Sent, but it didn’t arrive.",
    failed: "Not sent. Send it again",
    unknown: "We don’t know if this went out. Check",
  };
  for (const [state, text] of Object.entries(words)) {
    assert.ok(get(state).replaceAll(/\s+/g, " ").includes(text), state);
  }
  // Not knowing is no reason to send it twice.
  assert.doesNotMatch(get("unknown"), /Send it again/);
  assert.match(get("failed", { reason: "It’s a landline." }), /landline/);
});

test("only the last one says that it went well, and each one that it didn't", () => {
  const text = read(
    thread([
      ours({ id: "1", state: "delivered" }),
      ours({ id: "2", state: "failed" }),
      ours({ id: "3", state: "returned" }),
      ours({ id: "4", state: "delivered" }),
    ]),
  );
  assert.equal(text.split("Delivered.").length, 2);
  assert.match(text, /Not sent\./);
  assert.match(text, /didn’t arrive/);
});

test("without what it calls, a button isn't there", () => {
  assert.doesNotMatch(thread([ours({ state: "failed" })]), /<button/);
});

test("each day is a list under its name, also when it comes twice", () => {
  const html = thread([
    ours({ id: "1", day: "Monday" }),
    ours({ id: "2", day: "Monday" }),
    ours({ id: "3", day: "Today" }),
    ours({ id: "4", day: "Monday" }),
  ]);
  assert.equal(html.split("<ol").length - 1, 3);
  assert.equal(html.split("<h3").length - 1, 3);
});

test("only addresses of pages become links", () => {
  const html = thread([
    ours({
      text: "See https://smeech.example/nest?a=1. Not javascript:alert(1) or <b>this</b>",
    }),
  ]);
  assert.match(html, /href="https:\/\/smeech\.example\/nest\?a=1"/);
  assert.equal(html.split("<a ").length - 1, 1);
  assert.doesNotMatch(html, /<b>/);
});

test("a file that is gone, nobody yet, loading and failed say so", () => {
  const gone = thread([ours({ files: [{ name: "grate.jpg" }] })]);
  assert.match(read(gone), /grate\.jpg\|isn’t there any more/);
  assert.match(thread([]), /Nobody has written yet/);
  const loading = thread([], { loading: true });
  assert.match(loading, /Loading messages/);
  assert.doesNotMatch(loading, /Nobody/);
  const failed = thread([], { error: "They didn’t come through." });
  assert.match(failed, /didn’t come through/);
  assert.doesNotMatch(failed, /Nobody/);
  const closed = thread([], { closedText: "No more texts.", children: "Box" });
  assert.match(closed, /No more texts/);
  assert.doesNotMatch(closed, /Box/);
});

const first = {
  "message thread": "message-thread",
  "chat bubbles": "message-thread",
  "sms conversation": "message-thread",
  "delivery status": "message-thread",
  "comment thread": "history",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).slice(0, 4).join(", "));
  });
}
