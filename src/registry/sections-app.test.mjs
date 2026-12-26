import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { bundle } from "./bundle.mjs";
import { find } from "./library.mjs";

const first = {
  sidebar: "app-sidebar",
  "side navigation": "app-sidebar",
  "collapsible sidebar": "app-sidebar",
  "dashboard layout": "app-sidebar",
  "dashboard header": "app-header",
  "page header": "app-header",
  "top bar": "app-header",
  "account menu": "app-header",
  "bottom bar": "bottom-bar",
  "bottom navigation": "bottom-bar",
  "kpi row": "stats-row",
  "stats section": "stats-row",
  "settings page": "settings-form",
  "account settings": "settings-form",
  "danger zone": "settings-form",
  portfolio: "profile-maker",
  "artist profile": "profile-maker",
  "member profile": "profile-member",
  "employee profile": "profile-member",
  "inbox list": "inbox-list",
  "unread messages": "inbox-list",
  "mark as read": "inbox-list",
  "activity feed": "history",
  "comment thread": "history",
  "audit log": "history",
  "filter bar": "filter-bar",
  "table filters": "filter-bar",
  "host profile": "profile-listing",
  "seller profile": "profile-listing",
};
for (const [query, name] of Object.entries(first)) {
  test(`"${query}" finds ${name} first`, () => {
    assert.equal(find(query)[0], name, find(query).join(", "));
  });
}

test("a stat card and a profile card still come first by name", () => {
  assert.equal(find("stat card")[0], "stat-card");
  assert.equal(find("profile card")[0], "profile-card");
  assert.equal(find("user profile")[0], "profile-card");
});

const code = bundle(`
  import { renderToString } from "react-dom/server";
  import { AppSidebar } from "@/library/app-sidebar/app-sidebar";
  import { StatsRow } from "@/library/stats-row/stats-row";
  import { SettingsForm } from "@/library/settings-form/settings-form";
  import { ProfileListing } from "@/library/profile-listing/profile-listing";
  import { ProfileMaker } from "@/library/profile-maker/profile-maker";
  import { AppHeader } from "@/library/app-header/app-header";
  import { CountUp } from "@/library/count-up/count-up";
  import { FilterBar } from "@/library/filter-bar/filter-bar";
  import { History } from "@/library/history/history";
  import { InboxList } from "@/library/inbox-list/inbox-list";
  const icon = <svg />;
  globalThis.app = {
    sidebar: (props) => renderToString(<AppSidebar brand={{ name: "Alder", href: "/" }}
      groups={[{ items: [
        { label: "Notes", href: "/notes", icon, count: 120, countLabel: "not read", current: true },
        { label: "Fix", href: "/fix", icon, count: 0 },
      ] }]} {...props} />),
    stats: (props) => renderToString(<StatsRow title="Nights" items={[{ title: "Notes", value: 3 }]} {...props} />),
    settings: (props) => renderToString(<SettingsForm title="Account" onSave={() => {}} noScript="Write to us."
      groups={[{ id: "you", title: "You", fields: [
        { name: "email", label: "Email", type: "email", value: "a@b.co", required: "We need it." },
      ] }]} {...props} />),
    listing: (props) => renderToString(<ProfileListing name="Host" listingsTitle="Rooms" listings={[]} {...props} />),
    inbox: (props) => renderToString(<InboxList label="Tonight" items={[
      { id: "a", title: "Boxes", time: "22:30", isRead: true },
      { id: "b", title: "Rye", time: "23:05", href: "/b" },
      { id: "c", title: "Freezer", time: "23:40", isLead: true },
    ]} {...props} />),
    history: (props) => renderToString(<History label="Freezer" entries={Array.from({ length: 21 },
      (_, index) => ({ id: "e" + index, time: "0" + index, day: index < 20 ? "Sunday" : "Monday", text: "Entry" + index }))} {...props} />),
    filters: (props) => renderToString(<FilterBar action="/notes" clearHref="/notes"
      search={{ name: "q", label: "Search notes", value: "rye" }}
      filters={[{ name: "kind", label: "Kind", value: "broken", options: [
        { value: "broken", label: "Broken", count: 11 }, { value: "todo", label: "To do", count: 0 },
      ] }]} {...props} />),
    header: (props) => renderToString(<AppHeader title="Notes" {...props} />),
    count: (props) => renderToString(<CountUp value={9} {...props} />),
    maker: (props) => renderToString(<ProfileMaker name="Nell" lines={[]} workTitle="Pots" work={[]} {...props} />),
  };
`);
new Function("require", code)(createRequire(import.meta.url));
const { app } = globalThis;

test("sidebar: the choice is restored before it is drawn, and safely", () => {
  const page = app.sidebar({ rememberAs: "</script><b>" });
  assert.match(page, /<script[^>]*>try\{/);
  assert.ok(!page.includes("</script><b>"));
  assert.doesNotMatch(app.sidebar({ rememberAs: null }), /<script/);
});

test("sidebar: real links, the open page, and counts that can be read", () => {
  const page = app.sidebar({});
  assert.match(page, /<a[^>]*href="\/notes"[^>]*aria-current="page"/);
  assert.match(page, /99\+/);
  assert.match(page, /not read/);
});

test("settings: nothing typed can end up in the address", () => {
  const page = app.settings({});
  assert.match(page, /<form[^>]*method="post"/);
  assert.match(page, /<button[^>]*type="submit"[^>]* disabled=""/);
  assert.match(page, /<noscript>/);
});

test("settings: with an action it posts there without scripts", () => {
  const page = app.settings({ action: "/api/settings" });
  assert.match(page, /<form[^>]*action="\/api\/settings"/);
  assert.match(page, /name="group" value="you"/);
  assert.doesNotMatch(
    page.match(/<button[^>]*type="submit"[^>]*>/)[0],
    / disabled=""/,
  );
});

test("a host without reviews shows no average", () => {
  const page = app.listing({ rating: { value: 0, count: 0 } });
  assert.match(page, /No reviews yet/);
  assert.doesNotMatch(page, /\/ 5/);
});

test("stats: an error takes the place of the figures", () => {
  const page = app.stats({ error: "They didn’t come through." });
  assert.match(page, /come through/);
  assert.doesNotMatch(page, /Notes/);
});

test("a maker without work has no empty heading", () => {
  assert.doesNotMatch(app.maker({}), /Pots/);
});

test("inbox: the one that can't wait is first, and what isn't read says so", () => {
  const page = app.inbox({ onRead() {} });
  assert.ok(page.indexOf("Freezer") < page.indexOf("Boxes"));
  assert.equal(page.match(/Not read/g).length, 2);
  assert.equal(page.match(/<button/g).length, 2);
  assert.match(page, /<a[^>]*href="\/b"/);
  assert.doesNotMatch(app.inbox({}), /<button/);
});

test("inbox: the line for the end is empty while something isn't read", () => {
  assert.doesNotMatch(app.inbox({ allReadText: "All of it" }), /All of it/);
  const items = [{ id: "a", title: "Boxes", time: "22:30", isRead: true }];
  assert.match(app.inbox({ allReadText: "All of it", items }), /All of it/);
});

test("history: a long one folds in the middle, and is whole without scripts", () => {
  const page = app.history({});
  assert.match(page, /Show 9 more/);
  assert.equal(page.match(/<li[^>]*hidden noscript:block/g).length, 9);
  assert.match(page, /Entry20/);
  assert.equal(page.match(/Sunday/g).length, 1);
  assert.equal(page.match(/Monday/g).length, 1);
});

test("history: without scripts there is no form that leads nowhere", () => {
  const getForm = (props) => /<form[^>]*>/.exec(app.history(props))[0];
  assert.match(getForm({ onAdd() {} }), /noscript:hidden/);
  assert.doesNotMatch(getForm({ action: "/api/notes" }), /noscript:hidden/);
});

test("history: a form only for those who may write", () => {
  assert.doesNotMatch(app.history({}), /<form/);
  assert.match(
    app.history({ action: "/api/notes" }),
    /<form[^>]*method="post"/,
  );
  const closed = app.history({
    action: "/api/notes",
    closedText: "It is done.",
  });
  assert.doesNotMatch(closed, /<form/);
  assert.match(closed, /It is done/);
});

test("filters: a form that works through the address, once per name", () => {
  const page = app.filters({});
  assert.match(page, /<form[^>]*action="\/notes"[^>]*method="get"/);
  assert.match(page, /<input[^>]*name="q"[^>]*value="rye"/);
  assert.equal(page.match(/name="kind"/g).length, 1);
  assert.match(page, /<option value="broken" selected="">Broken \(11\)/);
  assert.match(page, /Filter, 1 chosen/);
  assert.match(page, /<a href="\/notes"/);
});

test("app header: the line under the bar is there only with something to say", () => {
  assert.match(app.header({ status: "No connection." }), /No connection/);
  assert.match(app.header({}), /<div role="status"[^>]*><\/div>/);
});

test("a duration of 0 doesn't hide the number until the scripts come", () => {
  assert.match(app.count({}), /data-count-up="waiting"/);
  assert.match(app.count({ duration: 0 }), /data-count-up="ready"/);
});

test("a figure that couldn't be had is no zero", () => {
  const html = app.stats({
    items: [{ title: "Read", value: null, missingText: "Not counted" }],
  });
  assert.match(html, /Not counted/);
  assert.doesNotMatch(html, />0</);
});

test("a bar without a title has no empty heading", () => {
  assert.doesNotMatch(app.header({ title: undefined }), /<h1/);
  assert.match(app.header(), /<h1/);
});
