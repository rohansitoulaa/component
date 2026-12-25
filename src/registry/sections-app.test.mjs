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
  "kpi row": "stats-row",
  "stats section": "stats-row",
  "settings page": "settings-form",
  "account settings": "settings-form",
  "danger zone": "settings-form",
  portfolio: "profile-maker",
  "artist profile": "profile-maker",
  "member profile": "profile-member",
  "employee profile": "profile-member",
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
