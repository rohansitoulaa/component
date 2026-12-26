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
    import { MessageBox } from "@/library/message-box/message-box";
    import { CallPlayer } from "@/library/call-player/call-player";
    import { StepForm } from "@/library/step-form/step-form";
    const all = { MessageThread, MessageBox, CallPlayer, StepForm };
    page.field = (name) => createElement("input", { name });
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
  "reply box": "message-box",
  "ai draft": "message-box",
  "call recording": "call-player",
  transcript: "call-player",
  voicemail: "call-player",
  wizard: "step-form",
  "multi step form": "step-form",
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

const box = (props) =>
  page.render("MessageBox", {
    conversationId: "imogen",
    recipientName: "Imogen",
    onUnsettled() {},
    onSend() {},
    onNote() {},
    ...props,
  });

test("the box says who reads it, and what the assistant wrote", () => {
  const text = read(box({ draft: { id: "d", text: "Thursday it is." } }));
  assert.match(text, /\|Text to Imogen\|Note for the team\|/);
  assert.match(
    text,
    /The assistant wrote this\. Read it before it goes\.\|Clear\|/,
  );
  assert.match(text, />?\|Thursday it is\.\|/);
  assert.doesNotMatch(read(box()), /assistant/);
});

test("a suggestion doesn't take the place of what was typed before", () => {
  const html = box({
    draft: { id: "d", text: "Thursday it is." },
    defaultKept: {
      customer: { field: { text: "Hello", files: [] }, rows: [] },
    },
  });
  assert.match(html, /<textarea[^>]*>Hello</);
  assert.match(read(html), /The assistant has a suggestion\.\|Put it in\|/);
});

test("without scripts, text and note are posted to their own addresses", () => {
  const forms = box({ action: "/texts", noteAction: "/notes" }).split("<form");
  assert.equal(forms.length, 3);
  assert.match(forms[1], /action="\/texts"[^]*name="text"/);
  assert.match(forms[2], /action="\/notes"[^]*name="note"/);
  // With nowhere to go, the button is off until the scripts are there.
  assert.match(box().split("<form")[1], /type="submit" disabled=""/);
});

test("who may not write to the customer can still write a note", () => {
  const html = box({
    closedText: "Only Hattie can text customers.",
    action: "/texts",
    noteAction: "/notes",
    defaultReader: "team",
  });
  assert.match(read(html), /Only Hattie can text customers\./);
  assert.doesNotMatch(html, /action="\/texts"/);
  assert.match(html, /action="\/notes"/);
});

const player = (props) => {
  const { title, speakers, lines, duration } = page.call;
  return page.render("CallPlayer", {
    title,
    speakers,
    duration,
    lines: lines.map((line, at) => ({ ...line, id: `l${at}` })),
    src: "/call.mp3",
    ...props,
  });
};

test("every line has its time, its speaker and its words", () => {
  const html = player();
  const text = read(html);
  assert.match(text, /\|0:00\|Assistant\|, \|Smeech, chimney sweeps/);
  assert.match(text, /\|0:09\|Imogen\|, \|Oh\. Hello/);
  assert.match(text, /0:00 of 2:46/);
  assert.match(html, /aria-label="Play from 0:31"/);
  assert.match(html, /preload="none"/);
  assert.match(text, /Does he mind \|dogs\|\(unclear\)\|\?/);
});

test("in a call, too, a machine never passes for a person", () => {
  const get = (speaker) =>
    read(player({ speakers: [{ id: "assistant", ...speaker }] }));
  assert.match(get({ kind: "assistant", name: "Ruby" }), /\|Assistant Ruby\|/);
  assert.match(get({ name: "Hattie" }), /\|0:00\|Speaker not known\|/);
  // Imogen isn't in the list now.
  assert.match(
    get({ kind: "assistant", name: "" }),
    /\|0:09\|Speaker not known\|/,
  );
});

test("a call without sound, without words or with some of them", () => {
  const mute = player({ src: undefined });
  assert.match(read(mute), /There’s no recording of this call\./);
  assert.match(read(mute), /Something is scratching/);
  assert.doesNotMatch(mute, /<audio|<button|role="slider"/);
  const wordless = read(player({ lines: [] }));
  assert.match(wordless, /There’s no transcript of this call\./);
  assert.match(wordless, /0:00 of 2:46/);
  assert.doesNotMatch(wordless, /A machine wrote this down/);
  assert.match(
    read(player({ loading: true })),
    /The rest is still being written down\./,
  );
  assert.match(
    read(player({ loading: true, lines: [] })),
    /The words are still being written down\./,
  );
});

test("long calls have hours, and short ones no search", () => {
  const line = { id: "a", start: 3675, speaker: "imogen", text: "Bye" };
  assert.match(read(player({ lines: [line], duration: 10800 })), /1:01:15/);
  assert.doesNotMatch(player(), /type="search"/);
});

const stepForm = (props) =>
  page.render("StepForm", {
    title: "A new booking",
    steps: ["who", "where", "when"].map((id) => ({
      id,
      name: `Name ${id}`,
      heading: `Which ${id}?`,
      content: () => page.field(id),
      summary: (answers) => [{ label: id, value: answers.get(id) }],
    })),
    submitLabel: "Book it",
    done: "Booked",
    onSend() {},
    ...props,
  });

test("all steps are in the page, and without scripts all are in sight", () => {
  const html = stepForm({ action: "/bookings" });
  const steps = [...html.matchAll(/data-step="(\w+)" class="([^"]*)"/g)];
  assert.deepEqual(
    steps.map(([, id]) => id),
    ["who", "where", "when", "review"],
  );
  for (const [, id, names] of steps.slice(1, 3)) {
    assert.match(names, /(^| )hidden( |$)/, id);
    assert.match(names, /noscript:block/, id);
  }
  assert.match(html, /<form[^>]*action="\/bookings"[^>]*method="post"/);
  // The browser's own checks still count then.
  assert.doesNotMatch(html, /novalidate/i);
  assert.match(html, /noscript:inline-flex[^>]*><span[^>]*>Book it</);
  assert.match(read(html), /Step 1 of 4, \|Which who\?/);
});

test("it starts where somebody left off", () => {
  const html = stepForm({ defaultStep: "when" });
  assert.match(read(html), /Step 3 of 4/);
  assert.match(html, /<button[^>]*>Name who</);
  assert.match(html, /aria-current="step"[^>]*>Name when</);
  assert.match(html, /<span[^>]*>Read it back</);
});

test("nobody counts steps that may still fall away", () => {
  const steps = [{ id: "a" }, { id: "b", skip: () => false }].map((step) => ({
    name: step.id,
    heading: step.id,
    content: () => page.field(step.id),
    summary: () => [],
    ...step,
  }));
  assert.match(read(stepForm({ steps })), /\|Step 1\|/);
  assert.match(read(stepForm({ steps, defaultStep: "b" })), /\|Step 2 of 3\|/);
});
